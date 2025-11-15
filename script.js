(function(){
	const STORAGE_KEY = 'blogs_v1';

	const form = document.getElementById('blog-form');
	const titleInput = document.getElementById('title');
	const contentInput = document.getElementById('content');
	const blogsContainer = document.getElementById('blogs');
	const exportBtn = document.getElementById('export-json');
	const clearBtn = document.getElementById('clear-blogs');
	const jsonModal = document.getElementById('json-modal');
	const jsonOutput = document.getElementById('json-output');
	const closeJsonBtn = document.getElementById('close-json');

	function getBlogs(){
		const raw = localStorage.getItem(STORAGE_KEY);
		return raw ? JSON.parse(raw) : [];
	}

	function saveBlogs(arr){
		localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
	}

	function escapeHTML(s){
		return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
	}

	function renderBlogs(){
		const blogs = getBlogs();
		if(!blogs.length){
			blogsContainer.innerHTML = '<p class="empty">No blogs yet. Add one above.</p>';
			return;
		}

		blogsContainer.innerHTML = blogs.map(b => {
			const contentHTML = escapeHTML(b.content).replace(/\n/g,'<br>');
			return `\n      <article class="blog" data-id="${b.id}">\n        <h2>${escapeHTML(b.title)}</h2>\n        <p class="meta">${new Date(b.createdAt).toLocaleString()}</p>\n        <p>${contentHTML}</p>\n        <div class="actions">\n          <button class="delete">Delete</button>\n        </div>\n      </article>`;
		}).join('');

		blogsContainer.querySelectorAll('.delete').forEach(btn => {
			btn.addEventListener('click', e => {
				const article = e.target.closest('.blog');
				deleteBlog(article.dataset.id);
			});
		});
	}

	function addBlog(title, content){
		const blogs = getBlogs();
		const blog = { id: Date.now().toString(), title, content, createdAt: new Date().toISOString() };
		blogs.unshift(blog);
		saveBlogs(blogs);
		renderBlogs();
	}

	function deleteBlog(id){
		const blogs = getBlogs().filter(b => b.id !== id);
		saveBlogs(blogs);
		renderBlogs();
	}

	function showJSON(){
		const blogs = getBlogs();
		jsonOutput.value = JSON.stringify(blogs, null, 2);
		jsonModal.classList.remove('hidden');
	}

	function closeJSON(){ jsonModal.classList.add('hidden'); }

	function clearAll(){
		if(!confirm('Delete all blogs?')) return;
		localStorage.removeItem(STORAGE_KEY);
		renderBlogs();
	}

	form.addEventListener('submit', e => {
		e.preventDefault();
		const title = titleInput.value.trim();
		const content = contentInput.value.trim();
		if(!title || !content){ alert('Please provide both title and content'); return; }
		addBlog(title, content);
		form.reset();
		titleInput.focus();
	});

	exportBtn.addEventListener('click', showJSON);
	closeJsonBtn.addEventListener('click', closeJSON);
	clearBtn.addEventListener('click', clearAll);

	
	renderBlogs();
})();

