let artistOutput = document.getElementById("artist-output");
let albumOutput = document.getElementById("album-output");
let songOutput = document.getElementById("song-output");


async function Select(tableStr, campStr, campWhereStr, valorStr){
  let res = await fetch("/api/select",{
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({table:tableStr, camp:campStr, campWhere:campWhereStr, valor:valorStr})
  });
  let json = await res.json();
  return json;
};


async function cargarDesplegables() {
  let resArtistes = await fetch("/api/artists", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: "artists" })
  });
  let jsonArtistes = await resArtistes.json();
  let artistes = jsonArtistes.result;

  // Desplegable ÀLBUM
  let selectArtista = document.getElementById("select-artista");
  if (selectArtista && artistes) {
    selectArtista.innerHTML = '<option value="">-- Selecciona --</option>';
    for (let i = 0; i < artistes.length; i++) {
      selectArtista.innerHTML += `<option value="${artistes[i].id}">${artistes[i].name}</option>`;
    }
  }

  // Desplegable CANÇÓ
  let selectArtistaSong = document.getElementById("select-artista-song");
  if (selectArtistaSong && artistes) {
    selectArtistaSong.innerHTML = '<option value="">-- Selecciona --</option>';
    for (let i = 0; i < artistes.length; i++) {
      selectArtistaSong.innerHTML += `<option value="${artistes[i].id}">${artistes[i].name}</option>`;
    }
  }
}

// Cridar la funció en obrir la pàgina
window.addEventListener("DOMContentLoaded", cargarDesplegables);

// FILTRE D'ÀLBUMS
let selectArtistaSong = document.getElementById("select-artista-song");
let selectAlbum = document.getElementById("select-album");

if (selectArtistaSong) {
  selectArtistaSong.addEventListener("change", async () => {
    let idArtista = selectArtistaSong.value;
    
    // Buidar l'àlbum si no hi ha artista triat
    if (idArtista == "") {
      selectAlbum.innerHTML = '<option value="">Selecciona un artista</option>';
      return; 
    }

    // Buscar els IDs dels àlbums d'aquest artista
    let relacions = await Select("artista_album", "id_album", "id_artista", idArtista);
    
    selectAlbum.innerHTML = '<option value="">-- Selecciona Àlbum --</option>';

    // Amb un for busquem el nom de cada àlbum
    for (let i = 0; i < relacions.length; i++) {
      let id_album = relacions[i].id_album;
      let dadesAlb = await Select("albums", "name", "id", id_album);
      
      if (dadesAlb.length > 0) {
        let nom_album = dadesAlb[0].name;
        selectAlbum.innerHTML += `<option value="${id_album}">${nom_album}</option>`;
      }
    }
  });
}


//  ARTISTES


// AFEGIR
document.getElementById("artist-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  let name = document.getElementById("artist-name").value;
  let res = await fetch("/api/AddArtist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: name })
  });
  artistOutput.textContent = await res.text();
  document.getElementById("artist-form").reset();
  cargarDesplegables(); // Actualitza els desplegables
});

// MODIFICAR
document.getElementById("artist-modify-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  let id = document.getElementById("artist-id-modify").value;
  let name = document.getElementById("artist-name-modify").value;
  let res = await fetch("/api/UpdateArtist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: id, name: name })
  });
  artistOutput.textContent = await res.text();
  cargarDesplegables();
});

// ELIMINAR
document.getElementById("artist-delete-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  let name = document.getElementById("artist-name-delete").value;
  let res = await fetch("/api/DeleteArtist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: name })
  });
  artistOutput.textContent = await res.text();
  cargarDesplegables();
});


// ÀLBUMS  


// AFEGIR 
document.getElementById("album-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  let name = document.getElementById("album-name").value;
  let idArtista = document.getElementById("select-artista").value;
  let res = await fetch("/api/AddAlbum", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: name, id_artista: idArtista })
  });
  albumOutput.textContent = await res.text();
  cargarDesplegables();
});

// ELIMINAR
document.getElementById("album-delete-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  let name = document.getElementById("album-name-delete").value;
  let res = await fetch("/api/DeleteAlbum", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: name })
  });
  albumOutput.textContent = await res.text();
  cargarDesplegables();
});


// CANÇONS 


// AFEGIR 
document.getElementById("song-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  let name = document.getElementById("song-name").value;
  let idAlbum = document.getElementById("select-album").value;
  let res = await fetch("/api/AddSong", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: name, id_album: idAlbum })
  });
  songOutput.textContent = await res.text();
  document.getElementById("song-form").reset();
});
// ELIMINAR
document.getElementById("song-delete-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  let name = document.getElementById("song-name-delete").value;
  let res = await fetch("/api/DeleteSong", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: name })
  });
  songOutput.textContent = await res.text();
});


// BOTONS DE CONSULTAR 


// CONSULTAR ARTISTES
document.getElementById("load-btn").addEventListener("click", async () => {
  let res = await fetch("/api/artists", { 
    method: "POST", 
    headers: { "Content-Type": "application/json" }, 
    body: JSON.stringify({ data: "artists" }) 
  });
  let json = await res.json();
  artistOutput.textContent = JSON.stringify(json.result, null, 2);
});

// CONSULTAR ALBUMS
document.getElementById("load-albums-btn").addEventListener("click", async () => {
  let res = await fetch("/api/artists", { 
    method: "POST", 
    headers: { "Content-Type": "application/json" }, 
    body: JSON.stringify({ data: "albums" }) 
  });
  let json = await res.json();
  albumOutput.textContent = JSON.stringify(json.result, null, 2);
});

// CONSULTAR CANÇONS
document.getElementById("load-songs-btn").addEventListener("click", async () => {
  let res = await fetch("/api/artists", { 
    method: "POST", 
    headers: { "Content-Type": "application/json" }, 
    body: JSON.stringify({ data: "songs" }) 
  });
  let json = await res.json();
  songOutput.textContent = JSON.stringify(json.result, null, 2);
});