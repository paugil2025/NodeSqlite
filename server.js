const express = require("express");
const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = process.env.PORT || 3000;

const dataDir = path.join(__dirname, "data");
const dbPath = path.join(dataDir, "artists.db");

fs.mkdirSync(dataDir, { recursive: true });

const db = new sqlite3.Database(dbPath);

// Creem la taula i ens assegurem que hi hagi dades inicials.
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS artists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    )
  `);

  // NOVES TAULES
  db.run(`
    CREATE TABLE IF NOT EXISTS albums (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS artista_album (
      id_artista INTEGER,
      id_album INTEGER,
      FOREIGN KEY(id_artista) REFERENCES artists(id),
      FOREIGN KEY(id_album) REFERENCES albums(id),
      PRIMARY KEY (id_artista, id_album)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS songs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      id_album INTEGER,
      FOREIGN KEY(id_album) REFERENCES albums(id)
    )
  `);

  // HASTA AQUI

  db.get("SELECT id FROM artists WHERE name = ?", ["Txarango"], (error, row) => {
    if (error) {
      console.log("Error comprovant dades inicials:", error.message);
      return;
    }

    if (!row) {
      db.run("INSERT INTO artists (name) VALUES (?)", ["Txarango"]);
    }
  });

  db.get("SELECT id FROM artists WHERE name = ?", ["Oques Grasses"], (error, row) => {
    if (error) {
      console.log("Error comprovant dades inicials:", error.message);
      return;
    }

    if (!row) {
      db.run("INSERT INTO artists (name) VALUES (?)", ["Oques Grasses"]);
    }
  });
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/select",(req,res)=>{
  // SELECT camp/camps FROM table WHERE campWhere = valor; 
  let tableName = req.body.table;
  let camp = req.body.camp;
  let campWhere = req.body.campWhere;
  let valor = req.body.valor;
  
  let sql= `SELECT ${camp} FROM ${tableName} WHERE ${campWhere} = (?)`;
  db.all(sql,[valor],(error,rows)=>{
    if(error){
      res.status(500).type("text").send(`Error: ${error.message}`);
      return;
    }
    res.status(200).json(rows);
  });

});

app.post("/api/AddArtist",  (req, res) => {
  const name = req.body.data;
  db.run("INSERT INTO artists (name) VALUES (?)", [name], (error) => {
    if (error) {
      res.status(500).type("text").send(`Error: ${error.message}`);
      return;
    }
    res.status(201).type("text").send(`Artista desat: ${name}`);
  });
});

app.post("/api/artists",  (req, res) => {
  const table = req.body.data;
  db.all(`SELECT * FROM ${table} ORDER BY id DESC`, (err, rows) => {
    if (err){
      return res.status(500).json({ error: err.message });
    }
    // console.log(rows);
    res.json({ result: rows });
  });
});

// MODIFICAR ARTISTA
app.post("/api/UpdateArtist", (req, res) => {
  const { id, name } = req.body;
  db.run("UPDATE artists SET name = ? WHERE id = ?", [name, id], (error) => {
    if (error) return res.status(500).send(`Error: ${error.message}`);
    res.status(200).send(`Artista actualitzat correctament.`);
  });
});

// ELIMINAR ARTISTA 
app.post("/api/DeleteArtist", (req, res) => {
  const name = req.body.data;
  db.run("DELETE FROM artists WHERE name = ?", [name], function(error) {
    if (error) {
      res.status(500).type("text").send(`Error: ${error.message}`);
      return;
    }
    res.status(200).type("text").send(`Artista eliminat: ${name}`);
  });
});

// AFEGIR ALBUM 
app.post("/api/AddAlbum", (req, res) => {
  const { name, id_artista } = req.body;
  db.run("INSERT INTO albums (name) VALUES (?)", [name], function(error) {
    if (error) return res.status(500).type("text").send(`Error: ${error.message}`);
    const newAlbumId = this.lastID;
    
    // TAULA INTERMITJA
    db.run("INSERT INTO artista_album (id_artista, id_album) VALUES (?, ?)", [id_artista, newAlbumId], (err2) => {
      if (err2) return res.status(500).type("text").send(`Error: ${err2.message}`);
      res.status(201).type("text").send(`Àlbum desat: ${name}`);
    });
  });
});

// ELIMINAR ALBUM
app.post("/api/DeleteAlbum", (req, res) => {
  const name = req.body.data;
  db.run("DELETE FROM albums WHERE name = ?", [name], function(error) {
    if (error) return res.status(500).send(`Error: ${error.message}`);
    res.status(200).send(`Àlbum eliminat: ${name}`);
  });
});

// AFEGIR CANÇÓ
app.post("/api/AddSong", (req, res) => {
  const { name, id_album } = req.body;
  db.run("INSERT INTO songs (name, id_album) VALUES (?, ?)", [name, id_album], (error) => {
    if (error) return res.status(500).type("text").send(`Error: ${error.message}`);
    res.status(201).type("text").send(`Cançó desada: ${name}`);
  });
});

// ELIMINAR CANÇO
app.post("/api/DeleteSong", (req, res) => {
  const name = req.body.data;
  db.run("DELETE FROM songs WHERE name = ?", [name], function(error) {
    if (error) return res.status(500).send(`Error: ${error.message}`);
    res.status(200).send(`Cançó eliminada: ${name}`);
  });
});

app.listen(PORT, () => {
  console.log(`Servidor a http://localhost:${PORT}`);
  console.log(`Base de dades SQLite: ${dbPath}`);
});
