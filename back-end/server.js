const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3001;
const CHARACTERS_FILE = path.join(__dirname, 'characters.json');

app.use(express.json());
app.use(cors());

async function readCharacters() {
  try {
    const data = await fs.readFile(CHARACTERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Erreur lors de la lecture du fichier:', error);
    return { characters: [] };
  }
}

async function writeCharacters(data) {
  try {
    await fs.writeFile(CHARACTERS_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Erreur lors de l\'écriture du fichier:', error);
    throw error;
  }
}


// GET /characters
app.get('/characters', async (_req, res) => {
  try {
    const data = await readCharacters();
    res.json(data.characters);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /characters/:id 
app.get('/characters/:id', async (req, res) => {
  try {
    const data = await readCharacters();
    const character = data.characters.find(c => c.id === parseInt(req.params.id));
    
    if (!character) {
      return res.status(404).json({ error: 'Personnage non trouvé' });
    }
    
    res.json(character);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// POST /characters
app.post('/characters', async (req, res) => {
  try {
    const { name, realName, universe } = req.body;
    
    if (!name || !realName || !universe) {
      return res.status(400).json({ error: 'Tous les champs sont requis' });
    }
    
    const data = await readCharacters();
    const newId = data.characters.length > 0 
      ? Math.max(...data.characters.map(c => c.id)) + 1 
      : 1;
    
    const newCharacter = {
      id: newId,
      name,
      realName,
      universe
    };
    
    data.characters.push(newCharacter);
    await writeCharacters(data);
    
    res.status(201).json(newCharacter);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// PUT /characters/:id
app.put('/characters/:id', async (req, res) => {
  try {
    const { name, realName, universe } = req.body;
    const characterId = parseInt(req.params.id);
    
    if (!name || !realName || !universe) {
      return res.status(400).json({ error: 'Tous les champs sont requis' });
    }
    
    const data = await readCharacters();
    const characterIndex = data.characters.findIndex(c => c.id === characterId);
    
    if (characterIndex === -1) {
      return res.status(404).json({ error: 'Personnage non trouvé' });
    }
    
    data.characters[characterIndex] = {
      id: characterId,
      name,
      realName,
      universe
    };
    
    await writeCharacters(data);
    res.json(data.characters[characterIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// DELETE /characters/:id
app.delete('/characters/:id', async (req, res) => {
  try {
    const characterId = parseInt(req.params.id);
    const data = await readCharacters();
    
    const characterIndex = data.characters.findIndex(c => c.id === characterId);
    
    if (characterIndex === -1) {
      return res.status(404).json({ error: 'Personnage non trouvé' });
    }
    
    const deletedCharacter = data.characters.splice(characterIndex, 1)[0];
    await writeCharacters(data);
    
    res.json({ message: 'Personnage supprimé avec succès', character: deletedCharacter });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});