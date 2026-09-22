
        const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzuBAYEo0Y-fow26Y5e2du-uJDqTbTXKdBX6cJrsMfQqwyM4jq_gOWCPt-FCzV814FTuQ/exec'; 

        let rawDataGames = [];
        let rawDataStudios = [];
        let rawDataEvents = [];

        let filteredGames = [];
        let filteredStudios = [];
        let filteredEvents = [];

        let currentTab = 'games'; 
        const ITEMS_PER_PAGE = 50;

        let currentPageGames = 1;
        let currentPageStudios = 1;
        let currentPageEvents = 1;

        let sortConfig = {
            games: { column: null, direction: 'asc' },
            studios: { column: null, direction: 'asc' },
            events: { column: null, direction: 'asc' }
        };

        const globalLoading = document.getElementById('globalLoading');
        const globalError = document.getElementById('globalError');
        const errorText = document.getElementById('errorText');
        const viewGames = document.getElementById('viewGames');
        const viewStudios = document.getElementById('viewStudios');
        const viewEvents = document.getElementById('viewEvents');
        const tabBtnGames = document.getElementById('tabBtnGames');
        const tabBtnStudios = document.getElementById('tabBtnStudios');
        const tabBtnEvents = document.getElementById('tabBtnEvents');

        const tableBodyGames = document.getElementById('tableBodyGames');
        const filterFormGames = document.getElementById('filterFormGames');
        const noResultsGames = document.getElementById('noResultsGames');
        const recordCountGames = document.getElementById('recordCountGames');
        const prevBtnGames = document.getElementById('prevBtnGames');
        const nextBtnGames = document.getElementById('nextBtnGames');

        const tableBodyStudios = document.getElementById('tableBodyStudios');
        const filterFormStudios = document.getElementById('filterFormStudios');
        const noResultsStudios = document.getElementById('noResultsStudios');
        const recordCountStudios = document.getElementById('recordCountStudios');
        const prevBtnStudios = document.getElementById('prevBtnStudios');
        const nextBtnStudios = document.getElementById('nextBtnStudios');

        const tableBodyEvents = document.getElementById('tableBodyEvents');
        const filterFormEvents = document.getElementById('filterFormEvents');
        const noResultsEvents = document.getElementById('noResultsEvents');
        const recordCountEvents = document.getElementById('recordCountEvents');
        const prevBtnEvents = document.getElementById('prevBtnEvents');
        const nextBtnEvents = document.getElementById('nextBtnEvents');

        const aiModal = document.getElementById('aiModal');
        const aiModalContent = document.getElementById('aiModalContent');
        const chatHistoryContainer = document.getElementById('chatHistoryContainer');
        const aiChatForm = document.getElementById('aiChatForm');
        const aiChatInput = document.getElementById('aiChatInput');
        const aiLoadingIndicator = document.getElementById('aiLoadingIndicator');
        const aiSubmitBtn = document.getElementById('aiSubmitBtn');
        let chatHistoryData = [];
        let isBackgroundLoading = false;

       async function fetchInitialData() {
            if (!SCRIPT_URL || SCRIPT_URL === 'YOUR_WEB_APP_URL_HERE') {
                showError("Please update the SCRIPT_URL variable.");
                return;
            }

            try {
                // Panggil 100 data pertama
                const firstBatchUrl = `${SCRIPT_URL}?offset=0&limit=100`;
                const response = await fetch(firstBatchUrl);
                
                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                
                const data = await response.json();
                if (data.error) throw new Error(data.error);

                // Masukkan data ke array utama
                rawDataGames = Array.isArray(data.games) ? data.games : [];
                rawDataStudios = Array.isArray(data.studios) ? data.studios : [];
                
                extractEventsFromStudios();

                filteredGames = [...rawDataGames];
                filteredStudios = [...rawDataStudios];
                filteredEvents = [...rawDataEvents];

                // Sembunyikan loader
                if (globalLoading) {
                    globalLoading.classList.add('opacity-0');
                    setTimeout(() => globalLoading.classList.add('hidden'), 300);
                }
                
                // Render tabel
                renderTableGames();
                renderTableStudios();
                renderTableEvents();

                // Jika ada data tersisa, ambil sisanya di background
                if (data.hasMore) {
                    fetchRemainingDataInBackground(100, 200);
                }
                
            } catch (error) {
                console.error("Error fetching data:", error);
                showError("Connection Error: " + error.message);
            }
        }

        async function fetchRemainingDataInBackground(offset, limit) {
            isBackgroundLoading = true;
            
            try {
                const nextUrl = `${SCRIPT_URL}?offset=${offset}&limit=${limit}`;
                const response = await fetch(nextUrl);
                if (!response.ok) return;

                const data = await response.json();
                if (!data || data.error) return;

                // Gabungkan data baru yang didapat di background ke data lama
                if (data.games && data.games.length > 0) {
                    rawDataGames = [...rawDataGames, ...data.games];
                }
                if (data.studios && data.studios.length > 0) {
                    rawDataStudios = [...rawDataStudios, ...data.studios];
                }

                // Re-ekstrak events & perbarui filter lokal
                extractEventsFromStudios();
                applyLocalFilterGames();
                applyLocalFilterStudios();
                applyLocalFilterEvents();

                // Jika masih ada sisa data lagi, panggil lagi batch berikutnya
                if (data.hasMore) {
                    fetchRemainingDataInBackground(offset + limit, limit);
                } else {
                    isBackgroundLoading = false;
                    console.log("Semua data berhasil dimuat penuh di background!");
                }
            } catch (err) {
                console.warn("Gagal memuat batch background:", err);
                isBackgroundLoading = false;
            }
        }

        function switchTab(tabName) {
            currentTab = tabName;
            
            const inactiveClass = "px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 text-slate-500 hover:text-slate-900 hover:bg-white/80";
            
            tabBtnGames.className = inactiveClass;
            tabBtnStudios.className = inactiveClass;
            tabBtnEvents.className = inactiveClass;
            
            viewGames.classList.add('hidden');
            viewStudios.classList.add('hidden');
            viewEvents.classList.add('hidden');

            if (tabName === 'games') {
                tabBtnGames.className = "px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-200 transform scale-105";
                viewGames.classList.remove('hidden');
            } else if (tabName === 'studios') {
                tabBtnStudios.className = "px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md shadow-purple-200 transform scale-105";
                viewStudios.classList.remove('hidden');
            } else if (tabName === 'events') {
                tabBtnEvents.className = "px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-200 transform scale-105";
                viewEvents.classList.remove('hidden');
            }
        }
        window.switchTab = switchTab;

        window.jumpToStudio = function(studioName) {
            switchTab('studios');
            const inputEl = document.querySelector('#filterFormStudios input[name="Game Studio"]');
            if (inputEl) inputEl.value = studioName;
            applyLocalFilterStudios();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };

        window.jumpToGames = function(studioName) {
            switchTab('games');
            // Set nilai pencarian ke input studio
            const inputEl = document.querySelector('#filterFormGames input[name="Game Studio"]');
            if (inputEl) inputEl.value = studioName;
            
            applyLocalFilterGames();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };

        function applyLocalFilterGames() {
            const formData = new FormData(filterFormGames);
            const sTitle = (formData.get('Game Title') || '').toLowerCase().trim();
            const sPlatform = (formData.get('Platform') || '').toLowerCase().trim();
            const sStudio = (formData.get('Game Studio') || '').toLowerCase().trim();

            filteredGames = rawDataGames.filter(row => {
                const rTitle = String(row['Game Title'] || '').toLowerCase();
                const rPlatform = String(row['Platform'] || '').toLowerCase();
                const rStudio = String(row['Game Studio'] || '').toLowerCase();
                const rPublisher = String(row['Publisher'] || '').toLowerCase();

                // Cek judul & platform
                const matchTitle = !sTitle || rTitle.includes(sTitle);
                const matchPlatform = !sPlatform || rPlatform.includes(sPlatform);
                
                // Pencarian Studio sekarang mencakup kolom 'Game Studio' ATAU 'Publisher'
                const matchStudioOrPublisher = !sStudio || rStudio.includes(sStudio) || rPublisher.includes(sStudio);

                return matchTitle && matchPlatform && matchStudioOrPublisher;
            });
            
            sortDataArray('games', filteredGames);
            currentPageGames = 1;
            renderTableGames();
        }

        window.resetGamesFilter = function() {
            filterFormGames.reset();
            filteredGames = [...rawDataGames];
            sortConfig.games = { column: null, direction: 'asc' };
            updateSortUI('games');
            currentPageGames = 1;
            renderTableGames();
        };

        function renderTableGames() {
            tableBodyGames.innerHTML = ''; 
            
            if (filteredGames.length === 0) {
                noResultsGames.classList.remove('hidden');
                recordCountGames.innerText = '0 games found';
                updatePaginationUIGames(0, 0);
                return;
            }
            noResultsGames.classList.add('hidden');

            const startIndex = (currentPageGames - 1) * ITEMS_PER_PAGE;
            const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredGames.length);
            const paginatedData = filteredGames.slice(startIndex, endIndex);

            // Dapatkan daftar seluruh nama studio (dibuat lowercase untuk pencocokan yang aman)
            const existingStudioNames = rawDataStudios
                .map(s => String(s['Game Studio'] || '').trim())
                .filter(s => s && s !== '-');

            paginatedData.forEach(row => {
                const tr = document.createElement('tr');
                tr.className = "hover:bg-indigo-50/50 transition-colors duration-200 group";
                
                // 1. Logika Tautan Game Studio
                const rawStudio = row['Game Studio'] || '-';
                let studioHtml = rawStudio;
                if (rawStudio !== '-') {
                    const safeParam = rawStudio.replace(/'/g, "\\'");
                    studioHtml = `<button onclick="jumpToStudio('${safeParam}')" class="text-indigo-600 hover:text-indigo-800 font-bold hover:underline text-left inline-flex items-center gap-1.5 px-2 py-1 -ml-2 rounded hover:bg-indigo-100/50 transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                                    ${escapeHtml(rawStudio)}
                                </button>`;
                }

                // 2. LOGIKA BARU: Tautan Publisher ke Studio Data
                const rawPublisher = String(row['Publisher'] || '-').trim();
                let publisherHtml = escapeHtml(rawPublisher);

                if (rawPublisher !== '-') {
                    // Cek apakah nama Publisher terdaftar di dalam database Studio
                    const matchedStudio = existingStudioNames.find(
                        sName => sName.toLowerCase() === rawPublisher.toLowerCase()
                    );

                    if (matchedStudio) {
                        const safePublisherParam = matchedStudio.replace(/'/g, "\\'");
                        publisherHtml = `<button onclick="jumpToStudio('${safePublisherParam}')" class="text-purple-600 hover:text-purple-800 font-bold hover:underline text-left inline-flex items-center gap-1 px-2 py-1 -ml-2 rounded hover:bg-purple-100/50 transition-colors" title="Lihat profil studio ${escapeHtml(matchedStudio)}">
                                            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 110 2h-3a1 1 0 01-1-1v-2a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H4a1 1 0 110-2V4zm3 1a1 1 0 000 2h1a1 1 0 100-2H7zm0 4a1 1 0 000 2h1a1 1 0 100-2H7zm0 4a1 1 0 000 2h1a1 1 0 100-2H7zm5-8a1 1 0 000 2h1a1 1 0 100-2h-1zm0 4a1 1 0 000 2h1a1 1 0 100-2h-1z" clip-rule="evenodd" /></svg>
                                            ${escapeHtml(rawPublisher)}
                                        </button>`;
                    }
                }

                // 3. Logika Judul & Link Game
                let titleHtml = escapeHtml(row['Game Title'] || '-');
                const gameLink = row['Link'] ? String(row['Link']).trim() : '';
                if (gameLink && gameLink !== '-') {
                    titleHtml = `<a href="${gameLink}" target="_blank" class="text-slate-900 font-extrabold text-base hover:text-blue-600 hover:underline inline-flex items-center gap-1">${titleHtml}</a>`;
                } else {
                    titleHtml = `<span class="font-extrabold text-slate-900 text-base">${titleHtml}</span>`;
                }

                // 4. Badge Platform
                let platformHtml = escapeHtml(row['Platform'] || '-');
                if(platformHtml.includes('PC')) platformHtml = `<span class="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-bold border border-blue-200 shadow-sm">PC</span>`;
                else if(platformHtml.includes('Nintendo')) platformHtml = `<span class="px-3 py-1 bg-rose-100 text-rose-700 rounded-lg text-xs font-bold border border-rose-200 shadow-sm">Nintendo</span>`;
                else if(platformHtml.includes('Android')) platformHtml = `<span class="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold border border-emerald-200 shadow-sm">Android</span>`;
                else if(platformHtml.includes('Playstation')) platformHtml = `<span class="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold border border-indigo-200 shadow-sm">Playstation</span>`;
                else if(platformHtml.includes('Xbox')) platformHtml = `<span class="px-3 py-1 bg-green-100 text-green-800 rounded-lg text-xs font-bold border border-green-200 shadow-sm">Xbox</span>`;
                else if(platformHtml.includes('Boardgame')) platformHtml = `<span class="px-3 py-1 bg-[#F5E6D3] text-[#5C4033] rounded-lg text-xs font-bold border border-[#DEB887] shadow-sm">Boardgame</span>`;
                else if(platformHtml !== '-') platformHtml = `<span class="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 shadow-sm">${platformHtml}</span>`;

                tr.innerHTML = `
                    <td class="p-5 px-6 text-slate-400 font-bold">${escapeHtml(row['No'] || '-')}</td>
                    <td class="p-5 px-6">${titleHtml}</td>
                    <td class="p-5 px-6">${platformHtml}</td>
                    <td class="p-5 px-6">${studioHtml}</td>
                    <td class="p-5 px-6 text-slate-500 font-medium">${publisherHtml}</td>
                    <td class="p-5 px-6 text-slate-500 font-medium tabular-nums whitespace-nowrap">${formatDate(row['Release Date'])}</td>
                `;
                tableBodyGames.appendChild(tr);
            });
            
            recordCountGames.innerText = `${filteredGames.length} game(s) found`;
            updatePaginationUIGames(startIndex, endIndex);
        }

        function updatePaginationUIGames(startIndex, endIndex) {
            const totalPages = Math.ceil(filteredGames.length / ITEMS_PER_PAGE);
            document.getElementById('pageStartGames').textContent = filteredGames.length ? startIndex + 1 : 0;
            document.getElementById('pageEndGames').textContent = endIndex;
            document.getElementById('pageTotalGames').textContent = filteredGames.length;

            prevBtnGames.disabled = currentPageGames === 1;
            nextBtnGames.disabled = currentPageGames === totalPages || totalPages === 0;
        }

        filterFormGames.addEventListener('submit', (e) => { e.preventDefault(); applyLocalFilterGames(); });
        filterFormGames.addEventListener('input', () => applyLocalFilterGames());
        prevBtnGames.addEventListener('click', () => { if (currentPageGames > 1) { currentPageGames--; renderTableGames(); } });
        nextBtnGames.addEventListener('click', () => { if (currentPageGames < Math.ceil(filteredGames.length / ITEMS_PER_PAGE)) { currentPageGames++; renderTableGames(); } });

        function applyLocalFilterStudios() {
            const formData = new FormData(filterFormStudios);
            const sName = (formData.get('Game Studio') || '').toLowerCase().trim();
            const sCity = (formData.get('City') || '').toLowerCase().trim();
            const sCategory = (formData.get('Category') || '').toLowerCase().trim();

            filteredStudios = rawDataStudios.filter(row => {
                const rName = String(row['Game Studio'] || '').toLowerCase();
                const rCity = String(row['City'] || '').toLowerCase();
                const rCategory = String(row['Category'] || '').toLowerCase();

                const matchName = !sName || rName.includes(sName);
                const matchCity = !sCity || rCity.includes(sCity);
                
                // Pencocokan kategori
                const matchCategory = !sCategory || rCategory.includes(sCategory);

                return matchName && matchCity && matchCategory;
            });
            
            sortDataArray('studios', filteredStudios);
            currentPageStudios = 1;
            renderTableStudios();
        }

        window.resetStudiosFilter = function() {
            filterFormStudios.reset();
            filteredStudios = [...rawDataStudios];
            sortConfig.studios = { column: null, direction: 'asc' };
            updateSortUI('studios');
            currentPageStudios = 1;
            renderTableStudios();
        };

        function renderTableStudios() {
            tableBodyStudios.innerHTML = ''; 
            
            if (filteredStudios.length === 0) {
                noResultsStudios.classList.remove('hidden');
                recordCountStudios.innerText = '0 studios found';
                updatePaginationUIStudios(0, 0);
                return;
            }
            noResultsStudios.classList.add('hidden');

            const startIndex = (currentPageStudios - 1) * ITEMS_PER_PAGE;
            const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredStudios.length);
            const paginatedData = filteredStudios.slice(startIndex, endIndex);

            paginatedData.forEach((row, index) => {
                const trMain = document.createElement('tr');
                trMain.className = "hover:bg-purple-50/70 transition-colors duration-200 cursor-pointer group border-b border-slate-100";
                
                const trDetail = document.createElement('tr');
                trDetail.className = "hidden bg-gradient-to-br from-purple-50/50 to-indigo-50/30"; 
                trDetail.id = `studio-detail-${index}`;
                
                const studioName = row['Game Studio'] || '-';
                
                let emailHtml = '-';
                if (row['Email'] && row['Email'] !== '-') {
                    emailHtml = `<a href="mailto:${escapeHtml(row['Email'])}" class="text-indigo-600 font-bold hover:text-indigo-800 hover:underline inline-flex items-center gap-1.5 mt-0.5"><svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>${escapeHtml(row['Email'])}</a>`;
                }

                const studioAddress = row['Addreess'] || row['Address'] || '-';
                const safeParam = studioName.replace(/'/g, "\\'");
                const viewGamesBtn = `<button onclick="event.stopPropagation(); jumpToGames('${safeParam}')" class="px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 hover:from-purple-200 hover:to-pink-200 rounded-lg text-xs font-bold transition-all shadow-sm border border-purple-200 hover:shadow transform hover:scale-105 inline-flex items-center gap-1.5">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                        View Portfolio
                                      </button>`;

                trMain.innerHTML = `
                    <td class="p-5 px-6 text-slate-400 font-bold">${escapeHtml(row['No'] || '-')}</td>
                    <td class="p-5 px-6 font-extrabold text-slate-900 text-base">${escapeHtml(studioName)}</td>
                    <td class="p-5 px-6"><span class="bg-slate-100 text-slate-700 font-bold px-3 py-1 rounded-lg text-xs border border-slate-200">${escapeHtml(row['Category'] || '-')}</span></td>
                    <td class="p-5 px-6 text-slate-600 font-medium">${escapeHtml(row['City'] || '-')}</td>
                    <td class="p-5 px-6 text-slate-600 font-medium">${escapeHtml(row['Province'] || '-')}</td>
                    <td class="p-5 px-6 text-slate-500 font-medium">${escapeHtml(row['Platform'] || '-')}</td>
                    <td class="p-5 px-6 text-center">${viewGamesBtn}</td>
                    <td class="p-5 px-6 text-center text-slate-400 group-hover:text-purple-600 transition-colors">
                        <div class="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-purple-100 flex items-center justify-center mx-auto transition-colors">
                            <svg id="chevron-${index}" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 transition-transform duration-300" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                            </svg>
                        </div>
                    </td>
                `;

                trDetail.innerHTML = `
                    <td colspan="8" class="p-0 border-b border-purple-200">
                        <div class="px-8 py-6 grid grid-cols-1 md:grid-cols-3 gap-8 whitespace-normal shadow-inner relative">
                            <div class="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-purple-400 to-indigo-500"></div>

                            <div class="space-y-3 bg-white/60 p-4 rounded-xl border border-white shadow-sm">
                                <h4 class="font-extrabold text-indigo-900 text-xs uppercase tracking-widest flex items-center gap-2 mb-3 pb-2 border-b border-indigo-100">
                                    <span class="bg-indigo-100 p-1.5 rounded-lg text-indigo-600"><svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" /></svg></span>
                                    Contact Info
                                </h4>
                                <div class="text-sm text-slate-700 pl-1">
                                    <p class="mb-2 flex flex-col"><span class="text-xs font-bold text-slate-400 uppercase tracking-wide">Person</span> <span class="font-bold text-slate-800">${escapeHtml(row['Contact Person'] || '-')}</span></p>
                                    <p class="mb-2 flex flex-col"><span class="text-xs font-bold text-slate-400 uppercase tracking-wide">Phone</span> <span class="font-bold text-slate-800">${escapeHtml(row['Phone'] || row['Phone Number'] || '-')}</span></p>
                                    <p class="flex flex-col"><span class="text-xs font-bold text-slate-400 uppercase tracking-wide">Email</span> ${emailHtml}</p>
                                </div>
                            </div>

                            <div class="space-y-3 bg-white/60 p-4 rounded-xl border border-white shadow-sm">
                                <h4 class="font-extrabold text-indigo-900 text-xs uppercase tracking-widest flex items-center gap-2 mb-3 pb-2 border-b border-indigo-100">
                                    <span class="bg-pink-100 p-1.5 rounded-lg text-pink-600"><svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" /></svg></span>
                                    Location
                                </h4>
                                <div class="text-sm text-slate-700 pl-1">
                                    <p class="leading-relaxed font-medium">${escapeHtml(studioAddress)}</p>
                                </div>
                            </div>

                            <div class="space-y-3 bg-white/60 p-4 rounded-xl border border-white shadow-sm">
                                <h4 class="font-extrabold text-indigo-900 text-xs uppercase tracking-widest flex items-center gap-2 mb-3 pb-2 border-b border-indigo-100">
                                    <span class="bg-purple-100 p-1.5 rounded-lg text-purple-600"><svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd" /></svg></span>
                                    Event Highlights
                                </h4>
                                <div class="text-sm text-slate-700 pl-1 space-y-3">
                                    <div>
                                        <span class="text-xs font-bold text-slate-400 uppercase tracking-wide block mb-1">Events</span>
                                        <p class="leading-snug font-medium">${escapeHtml(row['Events'] || '-')}</p>
                                    </div>
                                    <div>
                                        <span class="text-xs font-bold text-slate-400 uppercase tracking-wide block mb-1">More Events</span>
                                        <p class="leading-snug font-medium">${escapeHtml(row['Extras Event'] || '-')}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </td>
                `;

                trMain.addEventListener('click', () => {
                    const isHidden = trDetail.classList.contains('hidden');
                    const chevron = document.getElementById(`chevron-${index}`);
                    
                    if (isHidden) {
                        trDetail.classList.remove('hidden');
                        chevron.classList.add('rotate-180');
                        trMain.classList.add('bg-purple-50/80');
                    } else {
                        trDetail.classList.add('hidden');
                        chevron.classList.remove('rotate-180');
                        trMain.classList.remove('bg-purple-50/80');
                    }
                });

                tableBodyStudios.appendChild(trMain);
                tableBodyStudios.appendChild(trDetail);
            });
            
            recordCountStudios.innerText = `${filteredStudios.length} studio(s) found`;
            updatePaginationUIStudios(startIndex, endIndex);
        }

        function updatePaginationUIStudios(startIndex, endIndex) {
            const totalPages = Math.ceil(filteredStudios.length / ITEMS_PER_PAGE);
            document.getElementById('pageStartStudios').textContent = filteredStudios.length ? startIndex + 1 : 0;
            document.getElementById('pageEndStudios').textContent = endIndex;
            document.getElementById('pageTotalStudios').textContent = filteredStudios.length;

            prevBtnStudios.disabled = currentPageStudios === 1;
            nextBtnStudios.disabled = currentPageStudios === totalPages || totalPages === 0;
        }

        filterFormStudios.addEventListener('submit', (e) => { e.preventDefault(); applyLocalFilterStudios(); });
        filterFormStudios.addEventListener('input', () => applyLocalFilterStudios());
        prevBtnStudios.addEventListener('click', () => { if (currentPageStudios > 1) { currentPageStudios--; renderTableStudios(); } });
        nextBtnStudios.addEventListener('click', () => { if (currentPageStudios < Math.ceil(filteredStudios.length / ITEMS_PER_PAGE)) { currentPageStudios++; renderTableStudios(); } });

        function extractEventsFromStudios() {
            let eventMap = {};
            
            rawDataStudios.forEach(studio => {
                // Konversi ke String secara aman
                const studioName = studio['Game Studio'] ? String(studio['Game Studio']).trim() : '';
                if (!studioName || studioName === '-') return;

                const ev1 = String(studio['Events'] || '').split(/[\n,]+/);
                const ev2 = String(studio['Extras Event'] || '').split(/[\n,]+/);
                
                const allEvents = [...ev1, ...ev2].map(e => String(e).trim()).filter(e => e && e !== '-');
                
                allEvents.forEach(ev => {
                    if (!eventMap[ev]) eventMap[ev] = { name: ev, studios: [] };
                    if (!eventMap[ev].studios.includes(studioName)) eventMap[ev].studios.push(studioName);
                });
            });

            rawDataEvents = Object.values(eventMap).map((item, index) => {
                return {
                    'No': index + 1,
                    'Event Name': item.name,
                    'Participating Studios': item.studios,
                    'Studio Count': item.studios.length
                };
            });
            
            rawDataEvents.sort((a, b) => a['Event Name'].localeCompare(b['Event Name']));
            rawDataEvents.forEach((item, idx) => item['No'] = idx + 1);
        }

        function applyLocalFilterEvents() {
            const formData = new FormData(filterFormEvents);
            const sName = (formData.get('Event Name') || '').toLowerCase().trim();
            const sStudio = (formData.get('Studio Name') || '').toLowerCase().trim();

            filteredEvents = rawDataEvents.filter(row => {
                const rName = String(row['Event Name'] || '').toLowerCase();
                const rStudios = row['Participating Studios'].join(' ').toLowerCase();

                return (!sName || rName.includes(sName)) &&
                       (!sStudio || rStudios.includes(sStudio));
            });
            
            sortDataArray('events', filteredEvents);
            currentPageEvents = 1;
            renderTableEvents();
        }

        window.resetEventsFilter = function() {
            filterFormEvents.reset();
            filteredEvents = [...rawDataEvents];
            sortConfig.events = { column: null, direction: 'asc' };
            updateSortUI('events');
            currentPageEvents = 1;
            renderTableEvents();
        };

        function renderTableEvents() {
            tableBodyEvents.innerHTML = ''; 
            
            if (filteredEvents.length === 0) {
                noResultsEvents.classList.remove('hidden');
                recordCountEvents.innerText = '0 events found';
                updatePaginationUIEvents(0, 0);
                return;
            }
            noResultsEvents.classList.add('hidden');

            const startIndex = (currentPageEvents - 1) * ITEMS_PER_PAGE;
            const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredEvents.length);
            const paginatedData = filteredEvents.slice(startIndex, endIndex);

            paginatedData.forEach(row => {
                const tr = document.createElement('tr');
                tr.className = "hover:bg-amber-50/50 transition-colors duration-200 group border-b border-slate-100";
                
                const studiosHtml = row['Participating Studios'].map(s => {
                    // Pastikan s dikonversi ke String sebelum di-replace
                    const safeParam = String(s).replace(/'/g, "\\'");
                    return `<button onclick="jumpToStudio('${safeParam}')" class="px-2.5 py-1 bg-white border border-slate-200 rounded text-xs font-bold text-slate-600 hover:text-amber-600 hover:border-amber-300 transition-colors shadow-sm mb-1 mr-1.5">${escapeHtml(s)}</button>`;
                }).join('');

                tr.innerHTML = `
                    <td class="p-5 px-6 text-slate-400 font-bold">${row['No']}</td>
                    <td class="p-5 px-6 font-extrabold text-slate-900 text-base">${escapeHtml(row['Event Name'])}</td>
                    <td class="p-5 px-6"><span class="px-3 py-1 bg-amber-100 text-amber-800 rounded-lg text-xs font-bold border border-amber-200 shadow-sm">${row['Studio Count']} Studios</span></td>
                    <td class="p-4 px-6 text-sm py-3">${studiosHtml}</td>
                `;
                tableBodyEvents.appendChild(tr);
            });
            
            recordCountEvents.innerText = `${filteredEvents.length} event(s) found`;
            updatePaginationUIEvents(startIndex, endIndex);
        }

        function updatePaginationUIEvents(startIndex, endIndex) {
            const totalPages = Math.ceil(filteredEvents.length / ITEMS_PER_PAGE);
            document.getElementById('pageStartEvents').textContent = filteredEvents.length ? startIndex + 1 : 0;
            document.getElementById('pageEndEvents').textContent = endIndex;
            document.getElementById('pageTotalEvents').textContent = filteredEvents.length;

            prevBtnEvents.disabled = currentPageEvents === 1;
            nextBtnEvents.disabled = currentPageEvents === totalPages || totalPages === 0;
        }

        filterFormEvents.addEventListener('submit', (e) => { e.preventDefault(); applyLocalFilterEvents(); });
        filterFormEvents.addEventListener('input', () => applyLocalFilterEvents());
        prevBtnEvents.addEventListener('click', () => { if (currentPageEvents > 1) { currentPageEvents--; renderTableEvents(); } });
        nextBtnEvents.addEventListener('click', () => { if (currentPageEvents < Math.ceil(filteredEvents.length / ITEMS_PER_PAGE)) { currentPageEvents++; renderTableEvents(); } });

        window.handleSort = function(tableType, column) {
            const config = sortConfig[tableType];
            
            if (config.column === column) {
                config.direction = config.direction === 'asc' ? 'desc' : 'asc';
            } else {
                config.column = column;
                config.direction = 'asc';
            }

            updateSortUI(tableType);

            if (tableType === 'games') {
                sortDataArray('games', filteredGames);
                currentPageGames = 1;
                renderTableGames();
            } else if (tableType === 'studios') {
                sortDataArray('studios', filteredStudios);
                currentPageStudios = 1;
                renderTableStudios();
            } else if (tableType === 'events') {
                sortDataArray('events', filteredEvents);
                currentPageEvents = 1;
                renderTableEvents();
            }
        };

        function sortDataArray(tableType, dataArray) {
            const config = sortConfig[tableType];
            if (!config.column) return;

            // Helper untuk mengubah berbagai format tanggal Excel/Tahun menjadi Timestamp yang dapat diurutkan
            const parseFlexibleDate = (str) => {
                if (!str || str === '-' || str === 'TBA' || str === 'tba') return 0;
                
                const cleanStr = String(str).trim();

                // 1. Jika datanya HANYA 4 digit angka tahun (contoh: "2020")
                if (/^\d{4}$/.test(cleanStr)) {
                    const year = parseInt(cleanStr, 10);
                    return new Date(year, 0, 1).getTime(); // Dianggap 1 Jan [Tahun]
                }

                // Mapping nama bulan singkatan (Indonesia/Inggris) ke index (0 - 11)
                const monthMap = {
                    jan: 0, feb: 1, mar: 2, apr: 3, mei: 4, may: 4, jun: 5,
                    jul: 6, agu: 7, aug: 7, sep: 8, okt: 9, oct: 9, nov: 10, des: 11, dec: 11
                };

                // 2. Jika datanya berformat Day-Month-Year (contoh: "01-jun-20" atau "15-Jun-2020")
                const dmyMatch = cleanStr.match(/^(\d{1,2})[-/ ]([a-zA-Z]{3,})[-/ ](\d{2,4})$/);
                if (dmyMatch) {
                    const day = parseInt(dmyMatch[1], 10);
                    const monthStr = dmyMatch[2].toLowerCase();
                    let year = parseInt(dmyMatch[3], 10);

                    // Jika tahun 2 digit (misal: "20"), ubah jadi 4 digit (misal: 2020)
                    if (year < 100) year += 2000;

                    const month = monthMap[monthStr] !== undefined ? monthMap[monthStr] : 0;
                    return new Date(year, month, day).getTime();
                }

                // 3. Fallback jika format tanggal biasa atau JavaScript Date bawaan
                const parsedNative = new Date(cleanStr).getTime();
                if (!isNaN(parsedNative)) return parsedNative;

                // 4. Jika gagal, coba ekstrak 2-4 digit angka terakhir sebagai tahun
                const yearEndMatch = cleanStr.match(/\d{2,4}$/);
                if (yearEndMatch) {
                    let year = parseInt(yearEndMatch[0], 10);
                    if (year < 100) year += 2000;
                    return new Date(year, 0, 1).getTime();
                }

                return 0; // Jika tidak bisa dibaca sama sekali
            };

            dataArray.sort((a, b) => {
                let valA = a[config.column];
                let valB = b[config.column];

                valA = valA === undefined || valA === null ? '' : valA;
                valB = valB === undefined || valB === null ? '' : valB;

                if (config.column === 'Release Date') {
                    valA = parseFlexibleDate(valA);
                    valB = parseFlexibleDate(valB);
                } else if (config.column === 'No' || config.column === 'Studio Count') {
                    valA = parseInt(valA) || 0;
                    valB = parseInt(valB) || 0;
                } else {
                    valA = String(valA).toLowerCase();
                    valB = String(valB).toLowerCase();
                }

                if (valA < valB) return config.direction === 'asc' ? -1 : 1;
                if (valA > valB) return config.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }

        function updateSortUI(tableType) {
            const config = sortConfig[tableType];
            const columns = tableType === 'games' 
                ? ['No', 'Game Title', 'Platform', 'Game Studio', 'Publisher', 'Release Date']
                : tableType === 'studios'
                    ? ['No', 'Game Studio', 'Category', 'City', 'Province', 'Platform'] // Included Province
                    : ['No', 'Event Name', 'Studio Count'];

            columns.forEach(col => {
                const el = document.getElementById(`sort-${tableType}-${col}`);
                if (!el) return;
                
                const activeColor = tableType === 'games' ? 'text-indigo-600' : (tableType === 'studios' ? 'text-purple-600' : 'text-amber-600');
                const inactiveColor = tableType === 'games' ? 'text-indigo-300' : (tableType === 'studios' ? 'text-purple-300' : 'text-amber-300');

                if (config.column === col) {
                    el.innerHTML = config.direction === 'asc' ? '↓' : '↑';
                    el.classList.add(activeColor);
                    el.classList.remove(inactiveColor);
                } else {
                    el.innerHTML = '↕';
                    el.classList.remove(activeColor);
                    el.classList.add(inactiveColor);
                }
            });
        }

        window.toggleAIModal = function(show) {
            if (show) {
                aiModal.classList.remove('opacity-0', 'pointer-events-none');
                setTimeout(() => aiModalContent.classList.remove('scale-95'), 50);
                aiChatInput.focus();
            } else {
                aiModalContent.classList.add('scale-95');
                setTimeout(() => aiModal.classList.add('opacity-0', 'pointer-events-none'), 300);
            }
        };

        function parseMarkdown(text) {
            return text.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
                       .replace(/\*(.*?)\*/g, '<i>$1</i>')
                       .replace(/\n/g, '<br>');
        }

        function addMessageToChat(text, isUser = false) {
            const wrapper = document.createElement('div');
            wrapper.className = `flex gap-4 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : ''}`;
            
            const avatar = isUser ? 
                `<div class="w-8 h-8 rounded-full bg-slate-200 flex-shrink-0 flex items-center justify-center text-slate-500 shadow-sm mt-1"><svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" /></svg></div>` :
                `<div class="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex-shrink-0 flex items-center justify-center text-white text-xs shadow-sm mt-1">✨</div>`;
            
            const bubbleStyle = isUser ? 
                `bg-indigo-600 text-white rounded-tr-none shadow-md border-transparent` : 
                `bg-white text-slate-700 rounded-tl-none shadow-sm border-slate-100`;

            wrapper.innerHTML = `
                ${avatar}
                <div class="border p-4 rounded-2xl ${bubbleStyle} text-sm leading-relaxed overflow-hidden">
                    ${isUser ? escapeHtml(text) : parseMarkdown(text)}
                </div>
            `;
            
            chatHistoryContainer.appendChild(wrapper);
            chatHistoryContainer.scrollTop = chatHistoryContainer.scrollHeight;
        }

        async function fetchGeminiAPI(prompt) {
            // 1. Ringkas data Games
            let validGamesCount = 0;
            let compressedGames = "GAMES DATA:\n";
            rawDataGames.forEach(g => {
                const title = String(g['Game Title'] || '').trim();
                if(title && title !== '-') {
                    validGamesCount++;
                    compressedGames += `- ${title} | ${g['Platform'] || '-'} | Studio: ${g['Game Studio'] || '-'}\n`;
                }
            });

            // 2. Ringkas data Studios
            let validStudiosCount = 0;
            let compressedStudios = "STUDIOS DATA:\n";
            rawDataStudios.forEach(s => {
                const name = String(s['Game Studio'] || '').trim();
                if(name && name !== '-') {
                    validStudiosCount++;
                    compressedStudios += `- ${name} | Cat: ${s['Category'] || '-'} | City: ${s['City'] || '-'}\n`;
                }
            });

            // 3. Ringkas data Events
            let validEventsCount = rawDataEvents.length;
            let compressedEvents = "EVENTS DATA:\n";
            rawDataEvents.forEach(e => {
                const eventName = String(e['Event Name'] || '').trim();
                if(eventName && eventName !== '-') {
                    compressedEvents += `- ${eventName} (${e['Studio Count']} studios)\n`;
                }
            });

            const systemInstructionText = `
            You are an AI assistant for the Indonesian Game Database.
            Answer user queries concisely based ONLY on the data below.

            METADATA: Games: ${validGamesCount}, Studios: ${validStudiosCount}, Events: ${validEventsCount}

            RULES:
            1. Be concise and direct.
            2. Maximum 3-5 examples per response.
            3. Use Markdown formatting.

            --- DATA START ---
            ${compressedGames}
            ${compressedStudios}
            ${compressedEvents}
            --- DATA END ---
            `;

            const apiKey = "AQ.Ab8RN6JbOhTZXf_tupHJR6FhibNZuKYLnslURV6QPrgN84CB4Q"; // Masukkan API Key kamu di sini
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;
            
            // Tambahkan input pesan user ke riwayat
            chatHistoryData.push({ role: "user", parts: [{ text: prompt }] });

            const payload = {
                contents: chatHistoryData,
                systemInstruction: {
                    parts: [{ text: systemInstructionText }]
                },
                generationConfig: {
                    temperature: 0.2,
                    maxOutputTokens: 4096
                }
            };

            const MAX_RETRIES = 3;

            // Gunakan loop sederhana agar tidak terjadi siklus error berulang (spamming)
            for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
                try {
                    const response = await fetch(apiUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });

                    // Jika terkena limit (429) atau server Google sibuk (503), tunggu sebentar lalu coba lagi
                    if (response.status === 429 || response.status === 503) {
                        if (attempt < MAX_RETRIES - 1) {
                            const delay = (attempt + 1) * 2000; // Jeda 2d, 4d
                            await new Promise(res => setTimeout(res, delay));
                            continue; // Coba loop berikutnya
                        }
                    }

                    if (!response.ok) {
                        const errorDetail = await response.text();
                        throw new Error(`[HTTP ${response.status}] ${errorDetail}`);
                    }

                    const result = await response.json();
                    const aiText = result?.candidates?.[0]?.content?.parts?.[0]?.text;
                    
                    if (aiText) {
                        // Sukses! Simpan respon AI ke riwayat dan kembalikan teksnya
                        chatHistoryData.push({ role: "model", parts: [{ text: aiText }] });
                        return aiText;
                    } else {
                        throw new Error("Respon kosong dari AI.");
                    }

                } catch (error) {
                    console.error(`Attempt ${attempt + 1} failed:`, error);
                    
                    // Jika ini percobaan terakhir dan masih gagal
                    if (attempt === MAX_RETRIES - 1) {
                        chatHistoryData.pop(); // Hapus pesan user terakhir agar percakapan bersih
                        return "Maaf, server AI sedang tidak merespon saat ini. Silakan coba kirim pesan lagi nanti ya!";
                    }
                }
            }
        }

        aiChatForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const userText = aiChatInput.value.trim();
            if (!userText) return;

            addMessageToChat(userText, true);
            aiChatInput.value = '';
            aiChatInput.disabled = true;
            aiSubmitBtn.disabled = true;
            aiLoadingIndicator.classList.remove('hidden');
            chatHistoryContainer.appendChild(aiLoadingIndicator);
            chatHistoryContainer.scrollTop = chatHistoryContainer.scrollHeight;

            const aiResponseText = await fetchGeminiAPI(userText);
            
            aiLoadingIndicator.classList.add('hidden');
            aiChatInput.disabled = false;
            aiSubmitBtn.disabled = false;
            addMessageToChat(aiResponseText, false);
            aiChatInput.focus();
        });

        aiModal.addEventListener('click', (e) => {
            if (e.target === aiModal) toggleAIModal(false);
        });

        function escapeHtml(unsafe) {
            return String(unsafe).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
        }

        function formatDate(dateString) {
            if (!dateString) return '-';
            if (dateString.length > 5 && isNaN(dateString)) {
                try {
                    const d = new Date(dateString);
                    if (!isNaN(d.getTime())) return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
                } catch(e) {}
            }
            return escapeHtml(dateString);
        }
        function showError(message) {
            globalLoading.classList.add('hidden');
            viewGames.classList.add('hidden');
            viewStudios.classList.add('hidden');
            viewEvents.classList.add('hidden');
            globalError.classList.remove('hidden');
            errorText.innerText = message;
        }

window.addEventListener('DOMContentLoaded', fetchInitialData);
