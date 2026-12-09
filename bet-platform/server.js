const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Dados falsos - depois ligas a uma API real tipo OddsAPI / Sportradar
let eventos = [
  { id: 1, liga: 'Champions League', casa: 'Real Madrid', fora: 'Man City', hora: '20:00', live: true, placar: '1-0', minuto: "67'", odds: { casa: 2.10, empate: 3.40, fora: 3.20 } },
  { id: 2, liga: 'Premier League', casa: 'Arsenal', fora: 'Chelsea', hora: '17:30', live: false, placar: '-', minuto: '', odds: { casa: 1.85, empate: 3.60, fora: 4.10 } },
  { id: 3, liga: 'Primeira Liga', casa: 'Benfica', fora: 'Porto', hora: '21:00', live: true, placar: '2-1', minuto: "78'", odds: { casa: 2.30, empate: 3.10, fora: 2.90 } },
  { id: 4, liga: 'La Liga', casa: 'Barcelona', fora: 'Sevilla', hora: '19:00', live: false, placar: '-', minuto: '', odds: { casa: 1.65, empate: 3.80, fora: 5.00 } },
  { id: 5, liga: 'Serie A', casa: 'Inter', fora: 'Juventus', hora: '19:45', live: false, placar: '-', minuto: '', odds: { casa: 2.45, empate: 3.20, fora: 2.80 } },
];

let user = { saldo: 125.50, apostas: [] };

app.get('/api/eventos', (req, res) => res.json(eventos));
app.get('/api/evento/:id', (req, res) => {
  const ev = eventos.find(e => e.id == req.params.id);
  res.json(ev || {});
});
app.get('/api/user', (req, res) => res.json(user));
app.post('/api/apostar', (req, res) => {
  const { eventoId, mercado } = req.body;
  const valor = Number(req.body.valor);
  const odd = Number(req.body.odd);
  if (!Number.isFinite(valor) || valor <= 0) return res.json({ erro: 'Valor inválido' });
  if (!Number.isFinite(odd) || odd <= 1) return res.json({ erro: 'Odd inválida' });
  if (!eventos.some(e => e.id == eventoId)) return res.json({ erro: 'Evento não encontrado' });
  if (valor > user.saldo) return res.json({ erro: 'Saldo insuficiente' });
  user.saldo = Math.round((user.saldo - valor) * 100) / 100;
  const aposta = { id: Date.now(), eventoId, mercado, odd, valor, status: 'aberta', ganhoPotencial: (valor * odd).toFixed(2) };
  user.apostas.push(aposta);
  res.json({ sucesso: true, aposta, saldo: user.saldo });
});

app.listen(PORT, () => console.log(`A correr em http://localhost:${PORT}`));
