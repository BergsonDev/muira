import express from "express";
import type { NextFunction, Request, Response } from "express";
import {auth, db } from "./firebase.js";
import type {ProductGeneric} from './schemas/InterfaceProductGenerice.js';
const server = express();
const PORT = 8080;

server.use(express.json());
server.use(express.static("public"));

const nfts = db.collection("nfts");
const artsDigitals = db.collection("artsDigitals");

async function autenticar(req: Request, res: Response, next: NextFunction) {
    const cabecalho = req.headers.authorization ?? "";
    const token = cabecalho.startsWith("Bearer ") ? cabecalho.slice(7) : "";

    if (!token) {
        res.status(401).json({ erro: "Você precisa estar logado." });
        return;
    }

    try {
        await auth.verifyIdToken(token);
        next(); // tudo certo: segue para a rota
    } catch {
        res.status(401).json({ erro: "Sessão inválida ou expirada." });
    }
}

server.get("/", (req, res) => {
    res.sendFile("index.html", { root: "public" });
});

server.post("/api/nfts",autenticar, async (req, res)=>{
    const {
        name,
        description,
        price,
        url
    } : ProductGeneric = req.body ?? {};

    const nft = {
        name,
        description,
        price,
        url
    }
    let erro : String|null = null;
    
    if(typeof nft.name !== "string" || typeof nft.description !== "string" || typeof nft.price !== "number" || typeof nft.url !== "string"){
        erro = "Erro, campos obrigatórios não preenchidos";
        res.status(400).json({erro})
        return;
    }

    const resDB = await nfts.add({...nft, created_at: Date.now()})
    res.status(201).json({id :resDB.id, ...nft})

})

server.post("/api/artsDigital",autenticar, async (req, res)=>{
    const {
        name,
        description,
        price,
        url
    } : ProductGeneric = req.body ?? {};

    const artsDigital = {
        name,
        description,
        price,
        url
    }
    let erro : String|null = null;
    
    if(typeof artsDigital.name !== "string" || typeof artsDigital.description !== "string" || typeof artsDigital.price !== "number" || typeof artsDigital.url !== "string"){
        erro = "Erro, campos obrigatórios não preenchidos";
        res.status(400).json({erro})
        return;
    }

    const resDB = await artsDigitals.add({...artsDigital, created_at: Date.now()})
    res.status(201).json({id :resDB.id, ...artsDigital})

})

server.get("/api/nfts",autenticar, async (req, res)=>{
    const query = await nfts.orderBy("created_at","desc").get(); 
    const data =query.docs.length == 0 ? []: query.docs.map((doc)=>({id : doc.id, ...doc.data() }))
    res.json(data);
})


server.get("/api/artsDigital",autenticar, async (req, res)=>{
    const query = await artsDigitals.orderBy("created_at","desc").get(); 
    const data = query.docs.length == 0 ? [] : query.docs.map((doc)=>({id : doc.id, ...doc.data() }))
    res.json(data);
})


server.get("/api/nfts/:id",autenticar, async (req, res)=>{
    const id = String(req.params.id);
    const doc = await nfts.doc(id).get();
    if(!doc.exists){
        res.status(404).json({erro: "NFT não encontrado."})
        return ;
    }

    res.json({id : doc.id, ...doc.data()})
})


server.get("/api/artsDigital/:id",autenticar, async (req, res)=>{
    const id = String(req.params.id);
    const doc = await artsDigitals.doc(id).get();
    if(!doc.exists){
        res.status(404).json({erro: "Arte Digital não encontrado."})
        return ;
    }

    res.json({id : doc.id, ...doc.data()})
})



server.delete("/api/nfts/:id",autenticar, async (req, res)=>{
    const id = String(req.params.id);
    const query = nfts.doc(id)
    const doc = await query.get()
    if(!doc.exists){
        res.status(404).json({erro: "NFT não encontrado."})
        return ;
    }

    await query.delete();
    res.status(204).send();
})


server.delete("/api/artsDigital/:id",autenticar, async (req, res)=>{
    const id = String(req.params.id);
    const query = artsDigitals.doc(id)
    const doc = await query.get()
    if(!doc.exists){
        res.status(404).json({erro: "Arte Digital não encontrado."})
        return ;
    }

    await query.delete();
    res.status(204).send();
})

server.put("/api/nfts/:id",autenticar, async (req, res)=>{
    const id = String(req.params.id);
    const {
        name,
        description,
        price,
        url
    } : ProductGeneric = req.body ?? {};

    const nft = {
        name,
        description,
        price,
        url
    }
    let erro : String|null = null;
    
    if(typeof nft.name !== "string" || typeof nft.description !== "string" || typeof nft.price !== "number" || typeof nft.url !== "string"){
        erro = "Erro, campos obrigatórios não preenchidos";
        res.status(400).json({erro})
        return;
    }

    const query = nfts.doc(id);

    const doc = await query.get();

    if(!doc.exists){
        res.status(404).json({erro:"NFT não encontrado."})
        return;
    }

    await query.update(nft)
    res.json({id : id, ...nft})
})


server.put("/api/artsDigital/:id",autenticar, async (req, res)=>{
    const id = String(req.params.id);
    const {
        name,
        description,
        price,
        url
    } : ProductGeneric = req.body ?? {};

    const artsDigital = {
        name,
        description,
        price,
        url
    }
    let erro : String|null = null;
    
    if(typeof artsDigital.name !== "string" || typeof artsDigital.description !== "string" || typeof artsDigital.price !== "number" || typeof artsDigital.url !== "string"){
        erro = "Erro, campos obrigatórios não preenchidos";
        res.status(400).json({erro})
        return;
    }

    const query = artsDigitals.doc(id);

    const doc = await query.get();

    if(!doc.exists){
        res.status(404).json({erro:"Arte Digital não encontrada."})
        return;
    }

    await query.update(artsDigital)
    res.json({id : id, ...artsDigital})
})

server.listen(PORT,(err)=>{
    if(err){
        console.log(`Não foi possível iniciar: a porta ${PORT} já está em uso`);
        process.exit(1);
    }

    console.log(`Projeto Muirã está em http://localhost:${PORT}`)
})