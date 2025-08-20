// test/alterarSenha.test.js
// Teste automático para alteração de senha do admin

const request = require('supertest');
const express = require('express');
const perfilRouter = require('../backend/perfil');

const app = express();
app.use(express.json());
app.use('/api/admin', perfilRouter);

describe('POST /api/admin/alterar-senha', () => {
  let token = 'admin'; // Simulação do token do admin

  it('deve retornar erro se não enviar token', async () => {
    const res = await request(app)
      .post('/api/admin/alterar-senha')
      .send({ senhaAtual: 'admin100', novaSenha: 'novaSenha123' });
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('deve retornar erro se senha atual estiver incorreta', async () => {
    const res = await request(app)
      .post('/api/admin/alterar-senha')
      .set('Authorization', `Bearer ${token}`)
      .send({ senhaAtual: 'errada', novaSenha: 'novaSenha123' });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('deve alterar a senha corretamente', async () => {
    const res = await request(app)
      .post('/api/admin/alterar-senha')
      .set('Authorization', `Bearer ${token}`)
      .send({ senhaAtual: 'admin100', novaSenha: 'novaSenha123' });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
