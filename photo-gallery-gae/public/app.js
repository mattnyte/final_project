async function register() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const res = await fetch("/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    alert(data.success ? data.message : data.error);
}

async function login() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    const res = await fetch("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
    });

    const data = await res.json();

    if (!data.success) {
        alert(data.error);
        return;
    }

    alert(data.message);

    document.getElementById("auth").style.display = "none";
    document.getElementById("app").style.display = "block";
    document.getElementById("logoutBtn").classList.remove("hidden");

    loadAllPhotos();
}

async function logout() {
    const res = await fetch("/auth/logout", { method: "POST" });
    const data = await res.json();

    alert(data.success ? data.message : data.error);

    if (data.success) {
        document.getElementById("auth").style.display = "block";
        document.getElementById("app").style.display = "none";
        document.getElementById("gallery").innerHTML = "";
        document.getElementById("logoutBtn").classList.add("hidden");
    }
}

function showUploadForm() {
    document.getElementById("uploadForm").style.display = "block";
}

async function uploadPhoto() {
    const fileInput = document.getElementById("photoFile");
    const title = document.getElementById("photoTitle").value;
    const description = document.getElementById("photoDescription").value;
    const tags = document.getElementById("photoTags").value;

    if (!fileInput.files[0]) {
        alert("Please select a file");
        return;
    }

    const formData = new FormData();
    formData.append("photo", fileInput.files[0]);
    formData.append("title", title);
    formData.append("description", description);
    formData.append("tags", tags);

    const res = await fetch("/photos/upload", {
        method: "POST",
        body: formData,
    });

    const data = await res.json();
    alert(data.success ? data.message : data.error);

    if (data.success) {
        document.getElementById("uploadForm").reset();
        document.getElementById("uploadForm").style.display = "none";
        loadAllPhotos();
    }
}

async function search() {
    const q = document.getElementById("search").value;
    const res = await fetch(`/photos/search?q=${q}`);
    const photos = await res.json();
    displayPhotos(photos);
}

async function loadAllPhotos() {
    const res = await fetch("/photos/search?q=");
    const photos = await res.json();
    displayPhotos(photos);
}

function displayPhotos(photos) {
    const gallery = document.getElementById("gallery");
    gallery.innerHTML = "";

    if (!Array.isArray(photos) || photos.length === 0) {
        gallery.innerHTML = "<p style='color:#666'>No photos found.</p>";
        return;
    }

    photos.forEach((p) => {
        const div = document.createElement("div");
        div.className = "card";
        div.innerHTML = `
            <img src="${p.URL}" alt="${p.Title}" />
            <p><strong>${p.Title}</strong></p>
            <p>${p.Description}</p>
            <p>Tags: ${p.Tags}</p>
            <a href="/photos/download/${p.PhotoID}">Download</a>
        `;
        gallery.appendChild(div);
    });
}
