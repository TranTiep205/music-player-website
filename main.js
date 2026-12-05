const $ = document.querySelector.bind(document)
const $$ = document.querySelectorAll.bind(document)

const PLAYER_STORAGE_KEY = 'F8_PLAYER'

const playerContainer = $('#playerContainer')
const loginRequired = $('#loginRequired')
const cd = $('.cd')
const heading = $('header h2')
const cdThumb = $('.cd-thumb')
const audio = $('#audio')
const playBtn = $('.btn-toggle-play')
const progress = $('#progress')
const nextBtn = $('.btn-next')
const prevBtn = $('.btn-prev')
const randomBtn = $('.btn-random')
const repeatBtn = $('.btn-repeat')
const playlist = $('.playlist')
const currentTimeDisplay = $('.current-time')
const durationDisplay = $('.duration')
const themeToggle = $('#themeToggle')
const searchInput = $('#searchInput')
const filterSelect = $('#filterSelect')
const logoutBtn = $('#logoutBtn')
const addToPlaylistBtn = $('#addToPlaylistBtn')
const personalPlaylist = $('#personalPlaylist')
const toast = document.getElementById('toast')
const volumeControl = $('#volume')
const volumeIcon = $('#volumeIcon')

const app = {
    hasUserInteracted: false,  
    currentIndex: 0,
    isPlaying: false,
    isRandom: false,
    isRepeat: false,
    isLoggedIn: false,        // sẽ được ghi đè ngay sau bởi dữ liệu từ server
    currentUserId: null,  
    personalPlaylistSongs: [], 
    isMuted: false,
    //config: JSON.parse(localStorage.getItem(PLAYER_STORAGE_KEY)) || {},
    songs: [
        {
            name: 'Nevada',
            singer: 'Vicetone',
            path: './assets/cdn/song1/song1.m3u8',
            image: './assets/image/song1.jpg'
        },
        {
            name: 'We\'ll Meet Again',
            singer: 'TheFatRat & Laura Brehm',
            path: './assets/cdn/song3/song3.m3u8',
            image: './assets/image/song2.jpg'
        },
        {
            name: 'Escaping Gravity',
            singer: 'TheFatRat & Cecilia Gault',
            path: './assets/cdn/song4/song4.m3u8',
            image: './assets/image/song3.jpg'
        },
        {
            name: 'All We Are',
            singer: 'Richello',
            path: './assets/cdn/song5/song5.m3u8',
            image: './assets/image/song4.jpg'
        },
        {
            name: 'That Girl',
            singer: 'Olly Murs',
            path: './assets/cdn/song2/song2.m3u8',
            image: './assets/image/song5.jpg'
        },
        {
            name: 'Wake Me Up',
            singer: 'Avicii',
            path: './assets/cdn/song6/song6.m3u8',
            image: './assets/image/song6.jpg'
        },
        {
            name: 'Faded',
            singer: 'Alan Walker',
            path: './assets/cdn/song7/song7.m3u8',
            image: './assets/image/song7.jpg'
        },
        {
            name: 'Outside',
            singer: 'Calvin Harris ft. Ellie Goulding',
            path: './assets/cdn/song8/song8.m3u8',
            image: './assets/image/song8.jpg'
        },
        {
            name: 'Love Me Again',
            singer: 'John Newman',
            path: './assets/cdn/song9/song9.m3u8',
            image: './assets/image/song9.jpg'
        },
        {
            name: 'Counting Stars',
            singer: 'OneRepublic',
            path: './assets/cdn/song10/song10.m3u8',
            image: './assets/image/song10.jpg'
        },
        
    ],
    /*setConfig: function(key, value) {
        this.config[key] = value;
        localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(this.config))
    },*/
    savePersonalPlaylist: function() {
    if (!this.isLoggedIn || !this.currentUserId) return;

    fetch('save_playlist.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            songs: this.personalPlaylistSongs  // ← KHÔNG CẦN GỬI user_id, server tự lấy từ session
        })
    })
    .then(r => r.json())
    .then(res => {
        if (!res.success) {
            console.error('Lỗi lưu playlist:', res.message || 'Unknown error');
            toast.textContent = 'Lỗi lưu playlist!';
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 3000);
        }
    })
    .catch(err => {
        console.error('Lỗi kết nối save_playlist.php:', err);
        });
    },
    render: function() {
    const filtered = this.filterSongs();
    const htmls = filtered.map((song, displayIndex) => {
        // Tìm index thật trong mảng gốc
        const realIndex = this.songs.indexOf(song);
        
        return `
            <div class="song ${realIndex === this.currentIndex ? 'active' : ''}" 
                 data-index="${realIndex}">
                <div class="thumb" style="background-image: url('${song.image}')"></div>
                <div class="body">
                    <h3 class="title">${song.name}</h3>
                    <p class="author">${song.singer}</p>
                </div>
                <div class="option">
                    <i class="fas fa-ellipsis-h"></i>
                </div>
            </div>`;
    });
    playlist.innerHTML = htmls.join('');
},
    renderPersonalPlaylist: function() {
        const htmls = this.personalPlaylistSongs.map((song, index) => {
            return `<div class="song" data-index="${index}" data-type="personal">
                    <div class="thumb" style="background-image: url('${song.image}')"></div>
                    <div class="body">
                        <h3 class="title">${song.name}</h3>
                        <p class="author">${song.singer}</p>
                    </div>
                    <div class="option">
                        <i class="fas fa-trash" data-index="${index}" data-type="personal"></i>
                    </div>
                </div>`;
        });
        personalPlaylist.innerHTML = htmls.join('');
    },
    filterSongs: function() {
        const searchTerm = searchInput.value.toLowerCase();
        const filterType = filterSelect.value;
        return this.songs.filter(song => {
            if (filterType === 'all') return true;
            if (filterType === 'name') return song.name.toLowerCase().includes(searchTerm);
            if (filterType === 'singer') return song.singer.toLowerCase().includes(searchTerm);
            return true;
        });
    },
    defineProperties: function() {
        Object.defineProperty(this, 'currentSong', {
            get: function() {
                return this.songs[this.currentIndex]
            }
        })
    },
    handleEvents: function() {
        const _this = this
        const cdWidth = cd.offsetWidth

        // Xu ly khi CD quay / dung
        const cdThumbAnimate = cdThumb.animate([
            { transform: 'rotate(360deg)'}
        ],{
            duration: 10000,
            iterations: Infinity //10s
        })
        cdThumbAnimate.pause()

        // Xử lý phóng to / thu nhỏ CD
        document.onscroll = function() {
            const scrollTop = window.scrollY || document.documentElement.scrollTop
            const newCdWidth = cdWidth - scrollTop
           
            cd.style.width = newCdWidth > 0 ? newCdWidth + 'px' : 0
            cd.style.opacity = newCdWidth / cdWidth
        }

        // Xử lý play/pause
        playBtn.onclick = function() {
            if(!_this.isLoggedIn) {
                window.location.href = 'login.php';
                return;
            }
            _this.hasUserInteracted = true
            if(_this.isPlaying) { 
                audio.pause()
            } else {
                audio.play()
            }
        }

        // Khi song duoc play
        audio.onplay = function() {
            _this.isPlaying = true
            playerContainer.classList.add('playing')
            cdThumbAnimate.play()
        }

        // Khi song duoc pause
        audio.onpause = function() {
            _this.isPlaying = false
            playerContainer.classList.remove('playing')
            cdThumbAnimate.pause()
        }

        // Khi tien do bai hat thay doi
        audio.ontimeupdate = function() {
            if(audio.duration) {
                const progressPercent = Math.floor(audio.currentTime / audio.duration * 100)
                progress.value = progressPercent
                _this.updateTimeDisplay()
            }
        }

        // Xu ly khi tua bai hat
        progress.onchange = function(e) {
            const seekTime = audio.duration / 100 * e.target.value
            audio.currentTime = seekTime
        }

        // Khi next song
        nextBtn.onclick = function() {
            if(!_this.isLoggedIn) {
                window.location.href = 'login.php';
                return;
            }
            if(_this.isRandom){
                _this.playRandomSong()
            } else {
                _this.nextSong()
            }
            _this.scrollToActiveSong()
        }

        // Khi prev song
        prevBtn.onclick = function() {
            if(!_this.isLoggedIn) {
                window.location.href = 'login.php';
                return;
            }
            if(_this.isRandom){
                _this.playRandomSong()
            } else {
                _this.prevSong()
            }
            _this.scrollToActiveSong()
        }

        // Khi xu ly bat / tat random song
        randomBtn.onclick = function() {
            if(!_this.isLoggedIn) {
                window.location.href = 'login.php';
                return;
            }
            _this.isRandom = !_this.isRandom
            // _this.setConfig('isRandom', _this.isRandom)
            randomBtn.classList.toggle('active', _this.isRandom)
        }

        // Xu ly viec repeat song
        repeatBtn.onclick = function() {
            if(!_this.isLoggedIn) {
                window.location.href = 'login.php';
                return;
            }
            _this.isRepeat = !_this.isRepeat
            // _this.setConfig('isRepeat', _this.isRepeat)
            repeatBtn.classList.toggle('active', _this.isRepeat)
        }

        // Xu ly next song khi audio ended
       audio.onended = function() {
    _this.hasUserInteracted = true  
    if (_this.isRepeat) {
        audio.play();
    } else {
        _this.nextSong();  // → tự động gọi loadCurrentSong(true)
    }
}

       // CLICK PLAYLIST
    playlist.onclick = function(e) {
    if (!_this.isLoggedIn) {
        window.location.href = 'login.php';
        return;
    }

    const songNode = e.target.closest('.song:not(.active)');
    
    // Bấm vào bài hát 
    if (songNode && !e.target.closest('.option')) {
        _this.hasUserInteracted = true
        // LẤY DANH SÁCH HIỆN TẠI ĐANG HIỂN THỊ TRÊN MÀN HÌNH
        const visibleSongs = Array.from(playlist.querySelectorAll('.song'));
        const clickedPosition = visibleSongs.indexOf(songNode); // vị trí trong danh sách hiện tại

        if (clickedPosition !== -1) {
            // TÌM BÀI HÁT THỰC TẾ TRONG MẢNG app.songs QUA data-index
            const realIndex = Number(songNode.dataset.index);
            
            _this.currentIndex = realIndex;
            _this.loadCurrentSong(true);
            _this.scrollToActiveSong();
        }
    }

    // Bấm vào nút 3 chấm
    if (e.target.closest('.option')) {
        const songNode = e.target.closest('.song');
        const index = Number(songNode.dataset.index);
        // TODO: mở menu thêm vào playlist, share, v.v.
        console.log('Option clicked for song index:', index);
    }
}

        // Toggle theme
        themeToggle.addEventListener('change', () => {
            if (themeToggle.checked) {
                document.body.setAttribute('data-theme', 'dark')
                localStorage.setItem('theme', 'dark')
            } else {
                document.body.removeAttribute('data-theme')
                localStorage.setItem('theme', 'light')
            }
        })

        // Load theme from localStorage
        if (localStorage.getItem('theme') === 'dark') {
            themeToggle.checked = true
            document.body.setAttribute('data-theme', 'dark')
        }

        // Handle search and filter
        searchInput.addEventListener('input', () => {
            _this.render();
        });

        filterSelect.addEventListener('change', () => {
            _this.render();
        });

        // Handle logout
        logoutBtn.addEventListener('click', () => {
        // Gọi file logout.php để hủy session thật sự trên server
        fetch('logout.php', {
            method: 'GET',
            credentials: 'same-origin'
        })
        .then(() => {
            _this.isLoggedIn = false;
            app.currentUserId = null;
            app.personalPlaylistSongs = [];

            toast.textContent = 'Đăng xuất thành công!';
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
                window.location.href = 'login.php'; 
            }, 2000);
        })
        .catch(() => {
            // Dù có lỗi vẫn chuyển về login
            window.location.href = 'login.php';
        });
    });

        // Handle add to personal playlist
        addToPlaylistBtn.addEventListener('click', () => {
            if(!_this.isLoggedIn) {
                window.location.href = 'login.php';
                return;
            }
            const currentSong = _this.currentSong;
            if (!_this.personalPlaylistSongs.some(song => song.name === currentSong.name)) {
                _this.personalPlaylistSongs.push(currentSong);
                _this.savePersonalPlaylist();
                _this.renderPersonalPlaylist();
            }
        });

        // Handle personal playlist interactions
        personalPlaylist.addEventListener('click', (e) => {
            if(!_this.isLoggedIn) {
                window.location.href = 'login.php';
                return;
            }
            const songNode = e.target.closest('.song');
            const trashIcon = e.target.closest('.fa-trash');

            if (songNode && !trashIcon) { // Click vào bất kỳ đâu trong song, trừ fa-trash
                const index = Number(songNode.dataset.index);
                const prevIndex = _this.currentIndex;
                _this.currentIndex = _this.songs.findIndex(song => song.name === _this.personalPlaylistSongs[index].name);

                // Chỉ load lại nếu bài hát thay đổi
                if (_this.currentIndex !== prevIndex) {
                    _this.loadCurrentSong(true);
                } else {
                    heading.textContent = _this.currentSong.name;
                    cdThumb.style.backgroundImage = `url('${_this.currentSong.image}')`;
                }

                // Toggle play/pause
                if (_this.isPlaying) {
                    audio.pause();
                    _this.isPlaying = false;
                    playerContainer.classList.remove('playing');
                    cdThumbAnimate.pause();
                } else {
                    audio.play();
                    _this.isPlaying = true;
                    playerContainer.classList.add('playing');
                    cdThumbAnimate.play();
                }

                _this.render();
            }

            if (trashIcon) {
                const index = Number(trashIcon.dataset.index);
                _this.personalPlaylistSongs.splice(index, 1);
                _this.savePersonalPlaylist();
                _this.renderPersonalPlaylist();
            }
        });

        // Handle volume control
        volumeControl.addEventListener('input', (e) => {
            if (!_this.isLoggedIn) {
                window.location.href = 'login.php';
                return;
            }
            audio.volume = e.target.value;
            _this.isMuted = e.target.value === 0;
            volumeIcon.className = _this.isMuted ? 'fas fa-volume-mute' : 'fas fa-volume-up';
        });

        // Handle mute/unmute with volume icon click
        volumeIcon.addEventListener('click', () => {
            if (!_this.isLoggedIn) {
                window.location.href = 'login.php';
                return;
            }
            _this.isMuted = !_this.isMuted;
            audio.volume = _this.isMuted ? 0 : volumeControl.value;
            volumeIcon.className = _this.isMuted ? 'fas fa-volume-mute' : 'fas fa-volume-up';
        });
    },
    updateTimeDisplay: function() {
        const currentTime = audio.currentTime
        const duration = audio.duration || 0
        const currentMin = Math.floor(currentTime / 60)
        const currentSec = Math.floor(currentTime % 60)
        const durMin = Math.floor(duration / 60)
        const durSec = Math.floor(duration % 60)
        currentTimeDisplay.textContent = `${currentMin}:${currentSec.toString().padStart(2, '0')}`
        durationDisplay.textContent = `${durMin}:${durSec.toString().padStart(2, '0')}`
    },
    scrollToActiveSong: function() {
        setTimeout(() => {
            $('.song.active').scrollIntoView({
                behavior: 'smooth',
                block: 'nearest'
            })
        }, 300)
    },
    loadCurrentSong: function(isUserClick = false) {
    heading.textContent = this.currentSong.name;
    cdThumb.style.backgroundImage = `url('${this.currentSong.image}')`;
    audio.src = this.currentSong.path;

    // Render playlist
    this.render();

    // CHỈ PLAY KHI LÀ CLICK TỪ NGƯỜI DÙNG HOẶC ĐANG PLAYING
    if (isUserClick || this.isPlaying) {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise
                .then(() => {
                    this.isPlaying = true;
                    playerContainer.classList.add('playing');
                    this.scrollToActiveSong();
                })
                .catch(err => {
                    console.log("Play bị chặn (Edge/Chrome policy):", err);
                    this.isPlaying = false;
                    playerContainer.classList.remove('playing');
                });
        }
    } else {
        // Không play tự động → chỉ load src + UI
        this.isPlaying = false;
        playerContainer.classList.remove('playing');
    }
},
    /*loadConfig: function() {
        this.isRandom = this.config.isRandom
        this.isRepeat = this.config.isRepeat
    },*/
    nextSong: function() {
        this.currentIndex++
        if(this.currentIndex >= this.songs.length){
            this.currentIndex = 0
        }
        this.loadCurrentSong(true)
    },
    prevSong: function() {
        this.currentIndex--
        if(this.currentIndex < 0){
            this.currentIndex = this.songs.length - 1
        }
        this.loadCurrentSong(true)
    },
    playRandomSong: function() {
        let newIndex
        do {
            newIndex = Math.floor(Math.random() * this.songs.length)
        } while(newIndex === this.currentIndex)
        this.currentIndex = newIndex
        this.loadCurrentSong(true)
    },
    start: function() {
        // Kiểm tra trạng thái đăng nhập
        if (!this.isLoggedIn) {
            loginRequired.style.display = 'block';
            playerContainer.style.display = 'none';
        } else {
            loginRequired.style.display = 'none';
            playerContainer.style.display = 'block';
            // Gan cau hinh tu config vao ung dung
            // this.loadConfig()

            // Định nghĩa các thuộc tính cho Object
            this.defineProperties()

            // Lắng nghe / xử lý các sự kiện (DOM EVENTS)
            this.handleEvents()
            
            // Tải thông tin bài hát đầu tiên vào UI khi chạy ứng dụng
            this.loadCurrentSong()

            // Render playlist
            this.render()

            // Render personal playlist
            this.renderPersonalPlaylist()

            // Hien thi trang thai ban dau cua button repeat/ random
            /* randomBtn.classList.toggle('active', this.isRandom)
            repeatBtn.classList.toggle('active', this.isRepeat) */
        }
    }
}

//app.start()
// === LOAD DỮ LIỆU ĐĂNG NHẬP + PLAYLIST TỪ SERVER ===
fetch('session_data.php')
    .then(response => response.json())
    .then(data => {
        app.isLoggedIn = data.isLoggedIn;
        app.currentUserId = data.user_id;
        app.personalPlaylistSongs = Array.isArray(data.personalPlaylistSongs) ? data.personalPlaylistSongs : [];

        app.renderPersonalPlaylist();

        if (app.isLoggedIn) {
            loginRequired.style.display = 'none';
            playerContainer.style.display = 'block';

            app.defineProperties();
            app.handleEvents(); 
            app.render();
            app.loadCurrentSong();
           

            // ĐOẠN NÀY BÂY GIỜ ĐÃ NẰM ĐÚNG TRONG if (app.isLoggedIn)
            const loadTopSongs = () => {
                fetch('get_top_songs.php')
                    .then(r => r.json())
                    .then(songs => {
                        const box = document.getElementById('topSongsList');
                        if (!box) return; // phòng hờ

                        if (!songs || songs.length === 0) {
                            box.innerHTML = '<p style="text-align:center; opacity:0.6; padding:50px 0; color:#aaa;">Chưa có bài nào được yêu thích</p>';
                            return;
                        }

                        box.innerHTML = songs.slice(0, 10).map((song, i) => `
                            <div class="top-song">
                                <span class="rank">${i + 1}</span>
                                <div class="thumb" style="background-image: url('${song.image}')"></div>
                                <div class="info">
                                    <h4>${song.name}</h4>
                                    <p>${song.singer}</p>
                                </div>
                                <span class="likes">${song.likes} ❤️</span>
                            </div>
                        `).join('');
                    })
                    .catch(err => {
                        console.error('Lỗi load BXH:', err);
                        const box = document.getElementById('topSongsList');
                        if (box) box.innerHTML = '<p style="color:#ff3366; text-align:center;">Lỗi tải BXH</p>';
                    });
            };

            loadTopSongs(); // GỌI NGAY SAU KHI ĐÃ LOGIN THÀNH CÔNG
        }
    })
    .catch(err => {
        console.error('Lỗi load session:', err);
        loginRequired.style.display = 'block';
        playerContainer.style.display = 'none';
    });
// MEDIA SESSION API – SIÊU PHẨM: PLAY/PAUSE + NEXT + PREV KHI TẮT MÀN HÌNH ĐIỆN THOẠI
if ('mediaSession' in navigator) {
    function updateMediaSession() {
        if (!app.currentSong) return;

        navigator.mediaSession.metadata = new MediaMetadata({
            title: app.currentSong.name,
            artist: app.currentSong.singer,
            album: 'Wave Music Player',
            artwork: [
                { src: app.currentSong.image, sizes: '96x96',   type: 'image/jpg' },
                { src: app.currentSong.image, sizes: '128x128', type: 'image/jpg' },
                { src: app.currentSong.image, sizes: '192x192', type: 'image/jpg' },
                { src: app.currentSong.image, sizes: '256x256', type: 'image/jpg' },
                { src: app.currentSong.image, sizes: '384x384', type: 'image/jpg' },
                { src: app.currentSong.image, sizes: '512x512', type: 'image/jpg' },
            ]
        });

        // CẬP NHẬT TRẠNG THÁI HIỆN TẠI CHO HỆ THỐNG
        navigator.mediaSession.playbackState = app.isPlaying ? 'playing' : 'paused';
    }

    // NÚT NEXT KHI TẮT MÀN HÌNH
    navigator.mediaSession.setActionHandler('nexttrack', () => {
        if (app.isRandom) {
            app.playRandomSong();
        } else {
            app.nextSong();
        }
        app.loadCurrentSong(true); // true để play luôn
        updateMediaSession();
    });

    // NÚT PREV KHI TẮT MÀN HÌNH
    navigator.mediaSession.setActionHandler('previoustrack', () => {
        app.prevSong();
        app.loadCurrentSong(true);
        updateMediaSession();
    });

    // NÚT PLAY KHI TẮT MÀN HÌNH
    navigator.mediaSession.setActionHandler('play', () => {
        audio.play().then(() => {
            app.isPlaying = true;
            playerContainer.classList.add('playing');
            updateMediaSession();
        });
    });

    // NÚT PAUSE KHI TẮT MÀN HÌNH
    navigator.mediaSession.setActionHandler('pause', () => {
        audio.pause();
        app.isPlaying = false;
        playerContainer.classList.remove('playing');
        updateMediaSession();
    });

    // TỰ ĐỘNG CẬP NHẬT KHI CHUYỂN BÀI HOẶC PLAY/PAUSE TRONG APP
    const originalLoadCurrentSong = app.loadCurrentSong;
    app.loadCurrentSong = function(isUserClick = false) {
        originalLoadCurrentSong.call(this, isUserClick);
        updateMediaSession();
    };

    audio.addEventListener('play', updateMediaSession);
    audio.addEventListener('pause', updateMediaSession);
    audio.addEventListener('ended', updateMediaSession);

    // Cập nhật lần đầu khi load trang
    updateMediaSession();
}

// TỰ ĐỘNG PHÁT BÀI ĐẦU TIÊN KHI USER CLICK LẦN ĐẦU (SAU KHI ĐÃ LOGIN)
document.addEventListener('click', function autoPlayFirst() {
    if (app.isLoggedIn && !app.isPlaying && !app.hasUserInteracted) {
        app.hasUserInteracted = true;
        app.loadCurrentSong(true);  // ← PHÁT BÀI ĐẦU LUÔN
        document.removeEventListener('click', autoPlayFirst);
    }
}, { once: true });

