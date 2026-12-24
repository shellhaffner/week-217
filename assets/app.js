(() => {
    'use strict';

    const data = window.LIBERTY_COUNTY_DATA;
    const reportCount = document.getElementById('report-count');
    const resultsCount = document.getElementById('results-count');
    const galleryList = document.getElementById('gallery-list');
    const searchInput = document.getElementById('call-sign-search');
    const clearSearch = document.getElementById('clear-search');
    const noResults = document.getElementById('no-results');
    const loadStatus = document.getElementById('load-status');
    const detailEmpty = document.getElementById('detail-empty');
    const detailEmptyTitle = document.getElementById('detail-empty-title');
    const detailEmptyMessage = document.getElementById('detail-empty-message');
    const detailContent = document.getElementById('detail-content');
    const detailAnnouncement = document.getElementById('detail-announcement');
    const detailCallsign = document.getElementById('detail-callsign');
    const detailPhoto = document.getElementById('detail-photo');
    const detailDescription = document.getElementById('detail-description');
    const detailMgrs = document.getElementById('detail-mgrs');
    const detailMgrsStatus = document.getElementById('detail-mgrs-status');
    const coordinates = document.getElementById('coordinates');
    const latitude = document.getElementById('latitude');
    const longitude = document.getElementById('longitude');
    const checkInSection = document.getElementById('check-in-section');
    const checkInList = document.getElementById('check-in-list');

    const imageNamePattern = /^[A-Za-z0-9-]+(?:_[A-Za-z0-9-]+)*\.(?:jpe?g|png)$/i;
    const callsignPattern = /^[A-Za-z0-9]+(?:[/-][A-Za-z0-9]+)*$/;
    let activeReport = null;
    let reports = [];

    function validateData(candidate) {
        if (!candidate || candidate.schemaVersion !== 1 || !Array.isArray(candidate.reports)) {
            return false;
        }

        const seenCallsigns = new Set();
        return candidate.reports.every((report) => {
            if (!report || typeof report.callsign !== 'string' ||
                !callsignPattern.test(report.callsign) ||
                seenCallsigns.has(report.callsign.toUpperCase()) ||
                typeof report.description !== 'string' ||
                !Array.isArray(report.checkIns) ||
                !report.checkIns.every((item) => typeof item === 'string') ||
                !report.mgrs || typeof report.mgrs.original !== 'string' ||
                !['VALID', 'INVALID'].includes(report.mgrs.status)) {
                return false;
            }

            seenCallsigns.add(report.callsign.toUpperCase());
            if (report.mgrs.status === 'VALID') {
                if (typeof report.mgrs.latitude !== 'string' ||
                    typeof report.mgrs.longitude !== 'string') {
                    return false;
                }
            } else if ('latitude' in report.mgrs || 'longitude' in report.mgrs) {
                return false;
            }

            return report.photo === null ||
                (report.photo &&
                    typeof report.photo.display === 'string' &&
                    imageNamePattern.test(report.photo.display) &&
                    typeof report.photo.thumbnail === 'string' &&
                    imageNamePattern.test(report.photo.thumbnail));
        });
    }

    function makePlaceholder(message) {
        const placeholder = document.createElement('div');
        placeholder.className = 'image-placeholder';
        placeholder.setAttribute('role', 'img');
        placeholder.setAttribute('aria-label', message);

        const label = document.createElement('span');
        label.textContent = message;
        placeholder.append(label);
        return placeholder;
    }

    function appendPhoto(container, fileName, altText, className) {
        const image = document.createElement('img');
        image.className = className;
        image.src = `./images/${encodeURIComponent(fileName)}`;
        image.alt = altText;
        image.loading = 'lazy';
        image.decoding = 'async';
        image.addEventListener('error', () => {
            image.replaceWith(makePlaceholder('PHOTO FILE UNAVAILABLE'));
        }, { once: true });
        container.append(image);
    }

    function renderEmptyDetail() {
        detailContent.hidden = true;
        detailEmpty.hidden = false;
        detailAnnouncement.textContent = '';
        const noIncidents = reports.length === 0;
        detailEmptyTitle.textContent = noIncidents ? 'No incidents' : 'Report details';
        detailEmptyMessage.textContent = noIncidents
            ? 'There are no incident descriptions to display.'
            : 'Select a callsign to view its simulated report.';
    }

    function renderDetail(report) {
        activeReport = report;
        detailEmpty.hidden = true;
        detailContent.hidden = false;
        detailAnnouncement.textContent = `Showing report for ${report.callsign}.`;
        detailCallsign.textContent = report.callsign;

        detailPhoto.replaceChildren();
        if (report.photo) {
            appendPhoto(
                detailPhoto,
                report.photo.display,
                `Damage assessment photo submitted for ${report.callsign}`,
                'detail-photo-image'
            );
        } else {
            detailPhoto.append(makePlaceholder('PHOTO NOT AVAILABLE'));
        }

        detailDescription.textContent = report.description.length > 0
            ? report.description
            : 'DESCRIPTION NOT AVAILABLE';
        detailMgrs.textContent = report.mgrs.original.length > 0
            ? report.mgrs.original
            : 'Not provided';
        detailMgrsStatus.textContent = report.mgrs.status;
        detailMgrsStatus.className = `status-pill status-${report.mgrs.status.toLowerCase()}`;

        const hasCoordinates = report.mgrs.status === 'VALID';
        coordinates.hidden = !hasCoordinates;
        if (hasCoordinates) {
            latitude.textContent = report.mgrs.latitude;
            longitude.textContent = report.mgrs.longitude;
        } else {
            latitude.textContent = '';
            longitude.textContent = '';
        }

        checkInList.replaceChildren();
        checkInSection.hidden = report.checkIns.length === 0;
        report.checkIns.forEach((sentence) => {
            const item = document.createElement('li');
            item.textContent = sentence;
            checkInList.append(item);
        });
    }

    function renderGallery() {
        const query = searchInput.value.trim().toLocaleLowerCase();
        const visibleReports = reports.filter((report) =>
            report.callsign.toLocaleLowerCase().includes(query)
        );

        if (activeReport && !visibleReports.includes(activeReport)) {
            activeReport = null;
            renderEmptyDetail();
        }

        galleryList.replaceChildren();
        visibleReports.forEach((report) => {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'gallery-card';
            card.dataset.callsign = report.callsign;
            card.setAttribute('aria-label', `Open report for ${report.callsign}`);
            card.setAttribute('aria-pressed', String(activeReport === report));

            const media = document.createElement('span');
            media.className = 'gallery-card-media';
            if (report.photo) {
                appendPhoto(
                    media,
                    report.photo.thumbnail,
                    `Thumbnail for ${report.callsign}`,
                    'gallery-thumbnail'
                );
            } else {
                media.append(makePlaceholder('NO PHOTO'));
            }

            const callsign = document.createElement('span');
            callsign.className = 'gallery-card-callsign';
            callsign.textContent = report.callsign;
            card.append(media, callsign);
            card.addEventListener('click', () => {
                activeReport = report;
                galleryList.querySelectorAll('.gallery-card').forEach((item) => {
                    item.setAttribute('aria-pressed', String(item === card));
                });
                renderDetail(report);
            });
            galleryList.append(card);
        });

        resultsCount.textContent = reports.length === 0
            ? '0 reports'
            : `${visibleReports.length} of ${reports.length} reports`;
        noResults.hidden = visibleReports.length > 0;
        noResults.textContent = reports.length === 0
            ? 'No incidents are currently reported.'
            : 'No reports match that callsign.';
    }

    if (!validateData(data)) {
        reportCount.textContent = '—';
        resultsCount.textContent = 'Data unavailable';
        loadStatus.textContent = 'Assessment data is missing or invalid. Reports are not displayed.';
        noResults.hidden = false;
        noResults.textContent = 'The report gallery is unavailable until valid data is loaded.';
        detailEmptyTitle.textContent = 'Reports unavailable';
        detailEmptyMessage.textContent = 'Incident details cannot be displayed until valid data is loaded.';
        return;
    }

    reports = [...data.reports].sort((left, right) =>
        left.callsign.localeCompare(right.callsign, undefined, { sensitivity: 'base', numeric: true })
    );
    reportCount.textContent = String(reports.length);
    loadStatus.textContent = reports.length > 0
        ? 'Simulated reports are shown below.'
        : 'No incidents are currently reported.';

    searchInput.addEventListener('input', () => {
        clearSearch.hidden = searchInput.value.length === 0;
        renderGallery();
    });

    clearSearch.addEventListener('click', () => {
        searchInput.value = '';
        clearSearch.hidden = true;
        renderGallery();
        searchInput.focus();
    });

    renderGallery();
    if (reports.length > 0) {
        renderDetail(reports[0]);
        renderGallery();
    } else {
        renderEmptyDetail();
    }
})();
