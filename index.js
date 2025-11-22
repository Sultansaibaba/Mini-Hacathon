(function () {
    // Storage keys
    const STORAGE_USER = 'mini_user_v1';
    const STORAGE_POSTS = 'mini_posts_v1';
    // UI
    const authBtn = document.getElementById('authBtn');
    const authOverlay = document.getElementById('authOverlay');
    const authTitle = document.getElementById('authTitle');
    const toggleAuth = document.getElementById('toggleAuth');
    const authSubmit = document.getElementById('authSubmit');
    const authClose = document.getElementById('authClose');
    const authEmail = document.getElementById('authEmail');
    const authPassword = document.getElementById('authPassword');
    const authName = document.getElementById('authName');
    const signupExtra = document.getElementById('signupExtra');
    const userWrap = document.getElementById('userWrap');
    const postingAs = document.getElementById('postingAs');
    const createArea = document.getElementById('createArea');
    const postText = document.getElementById('postText');
    const postBtn = document.getElementById('postBtn');
    //const imageUrl = document.getElementById('imageUrl');
    const feed = document.getElementById('feed');
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortSelect');
    const charCount = document.getElementById('charCount');
    const themeBtn = document.getElementById('themeBtn');
    const editOverlay = document.getElementById('editOverlay');
    const editText = document.getElementById('editText');
    const editImage = document.getElementById('editImage');
    const editSave = document.getElementById('editSave');
    const editCancel = document.getElementById('editCancel');
    const confirmOverlay = document.getElementById('confirmOverlay');
    const confirmMsg = document.getElementById('confirmMsg');
    const confirmYes = document.getElementById('confirmYes');
    const confirmNo = document.getElementById('confirmNo');

    let currentUser = null; // {name,email,password}
    let posts = []; // {id,text,image,createdAt,likes,likedBy:[emails],author:{name,email}}
    let isSignup = false;
    let postToEdit = null;
    let postToDelete = null;

    // Utilities
    const uuid = () => "id_" + Math.random().toString(36).slice(2, 9);
    const timeNow = () => new Date().toISOString();
    const fmtTime = s => {
        const d = new Date(s);
        return d.toLocaleString();
    }

    // Load from localStorage
    function load() {
        try {
            currentUser = JSON.parse(localStorage.getItem(STORAGE_USER)) || null
        } catch (e) {
            currentUser = null
        }
        try {
            posts = JSON.parse(localStorage.getItem(STORAGE_POSTS)) || []
        } catch (e) {
            posts = []
        }
    }

    function save() {
        localStorage.setItem(STORAGE_USER, JSON.stringify(currentUser));
        localStorage.setItem(STORAGE_POSTS, JSON.stringify(posts));
    }

    // Auth UI
    function openAuth() {
        authOverlay.classList.add('show');
    }

    function closeAuth() {
        authOverlay.classList.remove('show');
    }
    toggleAuth.addEventListener('click', () => {
        isSignup = !isSignup;
        updateAuthUI();
    });

    function updateAuthUI() {
        if (isSignup) {
            authTitle.textContent = 'Signup';
            toggleAuth.textContent = 'Switch to Login';
            signupExtra.style.display = 'block';
        } else {
            authTitle.textContent = 'Login';
            toggleAuth.textContent = 'Switch to Signup';
            signupExtra.style.display = 'none';
        }
    }

    authBtn.addEventListener('click', () => {
        openAuth();
    });
    authClose.addEventListener('click', () => {
        closeAuth();
    });

    authSubmit.addEventListener('click', () => {
        const email = authEmail.value.trim();
        const pass = authPassword.value;
        const name = authName.value.trim() || email.split('@')[0];
        if (!email || !pass) {
            alert('Provide email and password');
            return
        }
        if (isSignup) {
            // naive: store user in localStorage
            currentUser = {
                name,
                email,
                password: pass
            };
            // optional: auto-login
            alert('Signed up!');
        } else {
            // login: check saved user
            const saved = JSON.parse(localStorage.getItem(STORAGE_USER));
            if (saved && saved.email === email && saved.password === pass) {
                currentUser = saved;
            } else if (!saved) {
                alert('No user found. Please signup first.');
                return
            } else {
                alert('Wrong credentials');
                return
            }
        }
        save();
        renderAuthState();
        closeAuth();
    });

    function renderAuthState() {
        if (currentUser) {
            userWrap.textContent = `Welcome, ${currentUser.name}`;
            postingAs.textContent = currentUser.name;
            createArea.style.display = 'block';
            authBtn.textContent = 'Logout';
        } else {
            userWrap.textContent = 'Not logged in';
            postingAs.textContent = '';
            createArea.style.display = 'none';
            authBtn.textContent = 'Login / Signup';
        }
    }

    authBtn.addEventListener('click', () => {
        if (currentUser) { // logout
            if (confirm('Logout?')) {
                currentUser = null;
                save();
                renderAuthState();
            }
        } else openAuth();
    });

    // Posting
    postBtn.addEventListener('click', () => {
        const text = postText.value.trim();
        const mediaInput = document.getElementById('postMedia');
        const mediaFile = mediaInput.files[0];
        console.log(mediaFile);
        if (!currentUser) {
            alert('Please login to post');
            return
        }
        if (!text && !mediaFile) {
            alert('Enter text or upload media');
            return
        }


        if (mediaFile) {
            const reader = new FileReader();
            console.log(reader);

            reader.onload = function (e) {
                const p = {
                    id: uuid(),
                    text,
                    media: e.target.result,
                    mediaType: mediaFile.type,
                    createdAt: timeNow(),
                    likes: 0,
                    likedBy: [],
                    author: {
                        name: currentUser.name,
                        email: currentUser.email
                    }
                };
                posts.unshift(p);
                save();
                renderPosts();
            };
            reader.readAsDataURL(mediaFile);
        } else {
            const p = {
                id: uuid(),
                text,
                media: null,
                mediaType: null,
                createdAt: timeNow(),
                likes: 0,
                likedBy: [],
                author: {
                    name: currentUser.name,
                    email: currentUser.email
                }
            };
            posts.unshift(p);
            save();
            renderPosts();
        }
        postText.value = '';
        if (mediaInput) mediaInput.value = '';
        charCount.textContent = '0';
    });

    postText.addEventListener('input', () => {
        charCount.textContent = postText.value.length
    });

    // Render posts
    function renderPosts() {
        // filter
        const q = searchInput.value.trim().toLowerCase();
        let list = posts.slice();
        // sort
        const sort = sortSelect.value;
        if (sort === 'latest') list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        else if (sort === 'oldest') list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        else if (sort === 'liked') list.sort((a, b) => b.likes - a.likes);

        // search
        if (q) list = list.filter(p => (p.text || '').toLowerCase().includes(q) || (p.author && p.author
            .name && p.author.name.toLowerCase().includes(q)));

        feed.innerHTML = '';
        if (list.length === 0) {
            feed.innerHTML = '<div class="small-muted">No posts to show.</div>';
            return
        }
        console.log(list);
        list.forEach(p => {
            const el = document.createElement('article');
            el.className = 'post';
            const liked = currentUser && p.likedBy && p.likedBy.includes(currentUser.email);
            el.innerHTML = `
                    <div class="meta">
                        <div class="who">
                        <div class="avatar">${(p.author && p.author.name) ? p.author.name.charAt(0).toUpperCase() : 'U'}</div>
                        <div><strong>${(p.author && p.author.name) ? p.author.name : 'Unknown'}</strong>
                        <div class="time">${fmtTime(p.createdAt)}</div></div>
                        </div>
                        <div class="small-muted">${p.id}</div>
                    </div>
                    <div class="content">${escapeHtml(p.text || '')}</div>

                    ${p.media && p.mediaType?.startsWith('image/')
                    ? `<img src="${escapeAttr(p.media)}" class="post-media" alt="Image">`
                    : p.media && p.mediaType?.startsWith('video/')
                        ? `<video controls class="post-media"><source src="${escapeAttr(p.media)}" type="${p.mediaType}"></video>`
                        : ''
                }

                    <div class="actions">
                        <div class="like ${liked ? 'liked' : ''}" data-id="${p.id}">❤ 
                        <span class="likes-count">${p.likes}</span></div>
                        <div class="btn ghost" data-edit="${p.id}">Edit</div>
                        <div class="btn ghost" data-del="${p.id}">Delete</div>
                    </div>
                    `;

            // event delegation later
            feed.appendChild(el);
        });
    }

    // Delegated click handling
    feed.addEventListener('click', (e) => {
        const likeBtn = e.target.closest('.like');
        if (likeBtn) {
            const id = likeBtn.dataset.id;
            toggleLike(id);
            return
        }
        const editBtn = e.target.closest('[data-edit]');
        if (editBtn) {
            const id = editBtn.dataset.edit;
            openEdit(id);
            return
        }
        const delBtn = e.target.closest('[data-del]');
        if (delBtn) {
            const id = delBtn.dataset.del;
            openConfirm('Delete this post?', () => {
                deletePost(id)
            });
            return
        }
    });

    function toggleLike(id) {
        if (!currentUser) {
            alert('Login to like');
            return
        }
        const p = posts.find(x => x.id === id);
        if (!p) return;
        const idx = p.likedBy.indexOf(currentUser.email);
        if (idx === -1) {
            p.likedBy.push(currentUser.email);
            p.likes = p.likedBy.length;
        } else {
            p.likedBy.splice(idx, 1);
            p.likes = p.likedBy.length
        }
        save();
        renderPosts();
    }

    function openEdit(id) {
        const p = posts.find(x => x.id === id);
        if (!p) {
            alert('Post not found');
            return
        }
        if (!currentUser || currentUser.email !== p.author.email) {
            alert('You can only edit your own posts');
            return
        }
        postToEdit = p;
        editText.value = p.text || '';
        editImage.value = p.image || '';
        editOverlay.classList.add('show');
    }

    editCancel.addEventListener('click', () => {
        editOverlay.classList.remove('show');
        postToEdit = null
    });
    editSave.addEventListener('click', () => {
        if (!postToEdit) return;
        postToEdit.text = editText.value;
        postToEdit.image = editImage.value || null;
        postToEdit.editedAt = timeNow();
        save();
        renderPosts();
        editOverlay.classList.remove('show');
        postToEdit = null;
    });

    function openConfirm(msg, onYes) {
        confirmMsg.textContent = msg;
        confirmOverlay.classList.add('show');
        postToDelete = {
            onYes
        };
    }
    confirmNo.addEventListener('click', () => {
        confirmOverlay.classList.remove('show');
        postToDelete = null
    });
    confirmYes.addEventListener('click', () => {
        if (postToDelete && postToDelete.onYes) postToDelete.onYes();
        confirmOverlay.classList.remove('show');
        postToDelete = null
    });

    function deletePost(id) {
        const idx = posts.findIndex(x => x.id === id);
        if (idx === -1) return;
        if (!currentUser || currentUser.email !== posts[idx].author.email) {
            alert('You can only delete your own posts');
            return
        }
        posts.splice(idx, 1);
        save();
        renderPosts();
    }

    // Search & sort handlers
    searchInput.addEventListener('input', () => renderPosts());
    sortSelect.addEventListener('change', () => renderPosts());

    // Theme
    const root = document.documentElement;

    function toggleTheme() {
        if (root.getAttribute('data-theme') === 'dark') {
            root.removeAttribute('data-theme');
            themeBtn.textContent = '🌙'
        } else {
            root.setAttribute('data-theme', 'dark');
            themeBtn.textContent = '☀️'
        }
    }
    themeBtn.addEventListener('click', toggleTheme);

    // Helpers
    function escapeHtml(s) {
        if (!s) return '';
        return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function escapeAttr(s) {
        return s.replace(/"/g, '&quot;').replace(/</g, '&lt;');
    }

    // Seed sample posts if none
    function seed() {
        if (posts.length === 0) {
            posts = [{
                id: uuid(),
                text: 'Welcome to your Mini Social feed! This is a sample post. Try creating one.',
                image: null,
                createdAt: new Date(Date.now() - 3600 * 1000).toISOString(),
                likes: 1,
                likedBy: [],
                author: {
                    name: 'System',
                    email: 'system@local'
                }
            },
            {
                id: uuid(),
                text: 'You can add an image via its URL and edit or delete your own posts.',
                image: 'https://picsum.photos/seed/1/600/300',
                createdAt: new Date().toISOString(),
                likes: 2,
                likedBy: [],
                author: {
                    name: 'System',
                    email: 'system@local'
                }
            }
            ];
            save();
        }
    }

    // Init
    load();
    seed();
    renderAuthState();
    renderPosts();

    // small UX: pressing Enter in auth password submits
    authPassword.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            authSubmit.click()
        }
    });

})();