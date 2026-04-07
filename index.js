const express = require("express");
const fs = require("fs");

const app = express();

app.use(express.json());

// CORS
app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    next();
});

let currentUser = null;

// REGISTRO
app.post("/users", (req, res) => {
    const data = fs.readFileSync("./db.json", "utf-8");
    const users = JSON.parse(data);

    const { nombre, email, password } = req.body;
    if (!password || password.trim() === "") {
    return res.status(400).json({ message: "La contraseña no puede estar vacía" });
}

    const exists = users.find(u => u.email === email);
    if (exists) {
        return res.status(400).json({ message: "Email ya existe" });
    }

    users.push({
        id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
        nombre,
        email,
        password
    });

    fs.writeFileSync("./db.json", JSON.stringify(users));

    res.json({ message: "Usuario registrado correctamente" });
});

// LOGIN
app.post("/auth/login", (req, res) => {
    const data = fs.readFileSync("./db.json", "utf-8");
    const users = JSON.parse(data);

    const { email, password } = req.body;

    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        return res.status(401).json({ message: "Usuario no encontrado" });
    }

    currentUser = user;

    res.json({ message: "Login exitoso", user });
});

// USUARIO ACTIVO
app.get("/auth/me", (req, res) => {
    if (!currentUser) {
        return res.status(401).json({ message: "No hay sesión" });
    }

    res.json(currentUser);
});

// LOGOUT
app.post("/auth/logout", (req, res) => {
    currentUser = null;
    res.json({ message: "Sesión cerrada" });
});

app.listen(3000, () => {
    console.log("Servidor en http://localhost:3000");
});