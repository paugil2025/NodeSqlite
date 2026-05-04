const form = document.getElementById("artist-form");
const loadButton = document.getElementById("load-btn");
const artistOutput = document.getElementById("artist-output");
const artistNameInput = document.getElementById("artist-name");

// BOTONS
const btn_conslt_artist = document.getElementById("btn_conslt_artist");
const btn_conslt_songs = document.getElementById("btn_conslt_songs");

// FORMULARIS
const formDeleteArtist = document.getElementById("artist-delete-form");
const formAlbum = document.getElementById("album-form");
const formSong = document.getElementById("song-form");



async function cargarDesplegables() {
  // DEMANA ARTISTES
  let resArtistes = await fetch("/api/artists", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: "artists" })
  });
  let jsonArtistes = await resArtistes.json();
  let artistes = jsonArtistes.result;

  let selectArtista = document.getElementById("select-artista");
  if (selectArtista && artistes) {
    selectArtista.innerHTML = "";
    for (let i = 0; i < artistes.length; i++) {
      selectArtista.innerHTML += `<option value="${artistes[i].id}">${artistes[i].name}</option>`;
    }
  }

  // DEMANA ALBUMS
  let resAlbums = await fetch("/api/artists", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: "albums" })
  });
  let jsonAlbums = await resAlbums.json();
  let albums = jsonAlbums.result;

  let selectAlbum = document.getElementById("select-album");
  if (selectAlbum && albums) {
    selectAlbum.innerHTML = "";
    for (let i = 0; i < albums.length; i++) {
      selectAlbum.innerHTML += `<option value="${albums[i].id}">${albums[i].name}</option>`;
    }
  }
}
// CRIDAR A LA PAGINA
window.addEventListener("DOMContentLoaded", cargarDesplegables);

btn_conslt_artist.addEventListener("click", async()=>{

  let artistList= await Select("artists","name",true,true);
  artistOutput.textContent = JSON.stringify(artistList);

});

btn_conslt_songs.addEventListener("click", async()=>{

  let songs= await Select("songs","name",true,true);
  artistOutput.textContent = JSON.stringify(songs);

});


async function Select(tableStr,campStr,campWhereStr,valorStr){

  const res = await fetch("/api/select",{
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: 
    JSON.stringify({table:tableStr,camp:campStr,campWhere:campWhereStr,valor:valorStr})
  });
  const json = await res.json();
  return json;

};

// dropdownTest.addEventListener("focus",async()=>{});

// GUARDAR ARTISTA
form.addEventListener("submit", async (event) => {
  event.preventDefault();//per defecte recarregaria la pagina així que evitem això.

  const name = artistNameInput.value.trim();
  if (!name) return;

  const res = await fetch("/api/AddArtist", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ data: name })
  });

  const message = await res.text();
  artistOutput.textContent = message;
  if (res.ok) form.reset();
  cargarDesplegables(); // Actualitzem els <select>
});


// ELIMINAR ARTISTA
document.getElementById("artist-delete-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = document.getElementById("artist-name-delete").value.trim();
  
  const res = await fetch("/api/DeleteArtist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: name })
  });
  const message = await res.text();
  artistOutput.textContent = message;
  
  document.getElementById("artist-delete-form").reset();
  cargarDesplegables(); // Actualitzem els <select>
});

// AFEGIR ALBUM
document.getElementById("album-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const nomAlbum = document.getElementById("album-name").value.trim();
  const idArtista = document.getElementById("select-artista").value;

  const res = await fetch("/api/AddAlbum", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: nomAlbum, id_artista: idArtista })
  });
  const message = await res.text();
  artistOutput.textContent = message;

  document.getElementById("album-form").reset();
  cargarDesplegables(); // Actualitzem els <select> per a que surti el nou àlbum a cançons
});

// AFEGIR CANÇO
document.getElementById("song-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const nomCanco = document.getElementById("song-name").value.trim();
  const idAlbum = document.getElementById("select-album").value;

  const res = await fetch("/api/AddSong", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: nomCanco, id_album: idAlbum })
  });
  const message = await res.text();
  artistOutput.textContent = message;

  document.getElementById("song-form").reset();
});




loadButton.addEventListener("click", async () => {

  let  text = "text a enviar en aquest cas la taula";
  text = "artists";
  // Fem una petició HTTP al servidor (Express)
  // fetch() envia una request al backend
  const res = await fetch("/api/artists", {
    // Tipus de petició
    // POST = enviem dades al servidor
    method: "POST",
    // Capçaleres HTTP
    // Indiquem que estem enviant dades en format JSON
    headers: {
      "Content-Type": "application/json"
    },

    // Cos de la petició (les dades que enviem)
    // Convertim l’objecte JS a text JSON
    body: JSON.stringify({ data: text })
  });

  // El servidor respon amb JSON
  const json = await res.json();
  // Mostrem el resultat a la textarea de sortida
  artistOutput.textContent = JSON.stringify(json.result, null, 2);

});
