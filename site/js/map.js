// Keep map creation and tile requests out of the list-only view.
(function () {
  const mapElement = document.getElementById("provider-map");
  const fallback = document.getElementById("map-fallback");
  const resetButton = document.getElementById("reset-map-view");
  let map = null;
  let markers = null;
  let tileLayer = null;
  let visibleProviders = [];
  let mapFailed = false;
  let mapVisible = false;
  let needsFit = true;
  let wheelHint = null;
  let wheelHintTimer = null;
  let wheelAccumulatorTimer = null;
  let wheelZoomAccumulator = 0;
  let ignoreWheelUntil = 0;

  function showFallback() {
    mapFailed = true;
    mapElement.hidden = true;
    fallback.hidden = false;
  }

  function officeAddress(provider) {
    if (typeof provider.address === "string" && provider.address.trim()) {
      return provider.address.trim();
    }
    return [provider.city, provider.state].filter(Boolean).join(", ");
  }

  // The kind of help tag ("Legal help" or "Community help"), then type and credential.
  function appendTypeLine(parent, provider) {
    const row = window.SacDirectory.rowModel(provider);
    const typeLine = [row.typeLine, row.credentialLine].filter(Boolean).join(" · ");
    const line = document.createElement("p");
    line.className = "map-popup-type";
    line.appendChild(window.SacProviderRow.helpTypeTag(row));
    if (typeLine) {
      line.append(" " + typeLine);
    }
    parent.appendChild(line);
  }

  // "legal" or "community" when every provider at this address is that kind, otherwise "mixed".
  function groupKind(group) {
    const kinds = new Set(group.providers.map(window.SacDirectory.helpTypeOf));
    return kinds.size === 1 ? Array.from(kinds)[0] : "mixed";
  }

  function popupContent(group) {
    const content = document.createElement("div");
    const address = document.createElement("p");
    address.className = "map-popup-address";
    address.textContent = officeAddress(group.providers[0]);

    if (group.providers.length === 1) {
      const provider = group.providers[0];
      const row = window.SacDirectory.rowModel(provider);
      const link = document.createElement("a");
      link.href = row.href;
      link.textContent = row.name;
      content.appendChild(link);
      appendTypeLine(content, provider);
      content.appendChild(address);

      const note = document.createElement("p");
      note.className = "map-popup-note";
      note.textContent = t("map.popupNote");
      content.appendChild(note);
      return content;
    }

    content.appendChild(address);
    const list = document.createElement("ul");
    list.className = "map-popup-list";
    group.providers.forEach(function (provider) {
      const row = window.SacDirectory.rowModel(provider);
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = row.href;
      link.textContent = row.name;
      item.appendChild(link);
      appendTypeLine(item, provider);
      list.appendChild(item);
    });
    content.appendChild(list);
    return content;
  }

  // Markers are plain CSS circles (no images, no inline styles, so the CSP stays strict):
  // legal help is a filled blue circle, community help is a white circle with a blue ring.
  // An address with both kinds uses the legal style; its popup tags each provider.
  function markerIcon(count, kind) {
    const grouped = count > 1;
    const size = grouped ? 26 : 18;
    const circle = document.createElement("span");
    circle.className = "provider-marker" +
      (grouped ? " provider-marker-group" : "") +
      (kind === "community" ? " provider-marker-community" : "");
    if (grouped) {
      circle.textContent = String(count);
    }
    return window.L.divIcon({
      className: "provider-marker-icon",
      html: circle.outerHTML,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2]
    });
  }

  function fitMapToProviders(groups) {
    if (!map) {
      return;
    }

    const locations = groups || window.SacDirectory.groupByLocation(visibleProviders);
    if (locations.length) {
      const bounds = window.L.latLngBounds(locations.map(function (group) {
        return [group.lat, group.lng];
      }));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    } else {
      map.setView([38.5816, -121.4944], 11);
    }
  }

  function showWheelHint() {
    wheelHint.classList.add("is-visible");
    window.clearTimeout(wheelHintTimer);
    wheelHintTimer = window.setTimeout(function () {
      wheelHint.classList.remove("is-visible");
    }, 1500);
  }

  function handleMapWheel(event) {
    window.clearTimeout(wheelAccumulatorTimer);
    wheelAccumulatorTimer = window.setTimeout(function () {
      wheelZoomAccumulator = 0;
    }, 300);

    if (!event.ctrlKey && !event.metaKey) {
      showWheelHint();
      return;
    }

    event.preventDefault();
    const now = Date.now();
    if (now < ignoreWheelUntil) {
      return;
    }

    wheelZoomAccumulator += event.deltaY;
    if (Math.abs(wheelZoomAccumulator) < 60) {
      return;
    }

    const zoomChange = wheelZoomAccumulator < 0 ? 1 : -1;
    const minZoom = map.getMinZoom();
    const maxZoom = map.getMaxZoom();
    const newZoom = Math.min(maxZoom, Math.max(minZoom, map.getZoom() + zoomChange));
    map.setZoomAround(map.mouseEventToContainerPoint(event), newZoom);
    wheelZoomAccumulator = 0;
    ignoreWheelUntil = now + 250;
  }

  function addMapWheelControls() {
    if (wheelHint) {
      return;
    }

    wheelHint = document.createElement("span");
    wheelHint.className = "map-wheel-hint";
    wheelHint.setAttribute("aria-hidden", "true");
    wheelHint.textContent = /Mac|iPhone|iPad/.test(navigator.userAgent)
      ? t("map.wheelHintMac")
      : t("map.wheelHint");
    mapElement.appendChild(wheelHint);
    mapElement.addEventListener("wheel", handleMapWheel, { passive: false });
  }

  function updateMarkers() {
    if (!map || !markers) {
      return;
    }

    markers.clearLayers();
    const groups = window.SacDirectory.groupByLocation(visibleProviders);
    groups.forEach(function (group) {
      const kind = groupKind(group);
      // For example "WEAVE (Community help)", so screen reader users hear the kind too.
      const title = group.providers.length === 1
        ? t("map.markerTitle", { name: group.providers[0].name, kind: HELP_TYPE_LABELS[kind] })
        : t("map.groupTitle", { count: group.providers.length });
      const marker = window.L.marker([group.lat, group.lng], {
        title: title,
        alt: title,
        keyboard: true,
        icon: markerIcon(group.providers.length, kind)
      });
      marker.bindPopup(popupContent(group));
      markers.addLayer(marker);

      const element = marker.getElement();
      if (element) {
        element.setAttribute("role", "button");
        element.setAttribute("aria-label", title);
        element.setAttribute("tabindex", "0");
      }
    });

    if (!mapVisible) {
      needsFit = true;
      return;
    }

    fitMapToProviders(groups);
    needsFit = false;
  }

  function initialize() {
    if (map) {
      return true;
    }
    if (typeof window.L === "undefined") {
      showFallback();
      return false;
    }

    try {
      map = window.L.map(mapElement, {
        scrollWheelZoom: false,
        // The zoom buttons are added below so their labels can be translated.
        zoomControl: false,
        minZoom: 9,
        maxZoom: 18,
        zoomAnimation: false,
        fadeAnimation: false,
        markerZoomAnimation: false
      }).setView([38.5816, -121.4944], 11);
      window.L.control.zoom({ zoomInTitle: t("map.zoomIn"), zoomOutTitle: t("map.zoomOut") }).addTo(map);
      tileLayer = window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
      }).addTo(map);
      // If the map images cannot load (blocked or offline) and none has loaded yet, point people to the list.
      let tileLoaded = false;
      tileLayer.on("tileload", function () { tileLoaded = true; fallback.hidden = true; });
      tileLayer.on("tileerror", function () { if (!tileLoaded) { fallback.hidden = false; } });
      markers = window.L.layerGroup().addTo(map);
      updateMarkers();
      addMapWheelControls();
      resetButton.hidden = false;
      return true;
    } catch (error) {
      console.error("The provider map could not be initialized.", error);
      if (map) {
        map.remove();
        map = null;
        markers = null;
        tileLayer = null;
      }
      showFallback();
      return false;
    }
  }

  window.SacDirectoryMap = Object.freeze({
    show: function () {
      if (mapFailed || !initialize()) {
        return;
      }
      mapVisible = true;
      mapElement.hidden = false;
      if (tileLayer && !map.hasLayer(tileLayer)) {
        tileLayer.addTo(map);
      }
      window.requestAnimationFrame(function () {
        if (map) {
          map.invalidateSize();
          if (needsFit) {
            fitMapToProviders();
            needsFit = false;
          }
        }
      });
    },
    hide: function () {
      mapVisible = false;
      if (map && tileLayer && map.hasLayer(tileLayer)) {
        map.removeLayer(tileLayer);
      }
    },
    setProviders: function (providers) {
      visibleProviders = Array.isArray(providers) ? providers : [];
      updateMarkers();
    }
  });

  resetButton.addEventListener("click", function () {
    if (map) {
      fitMapToProviders();
      needsFit = false;
    }
  });
})();
