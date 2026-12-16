import { HttpException, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/app.setup';
import { USERS_SERVICE } from '../src/users/users.types';

const account = { agency: '0001', number: '123456-7' };
const ana = { id: 'ana-id', name: 'Ana', email: 'ana@mail.com', account, createdAt: '2026-01-01' };
const bruno = { ...ana, id: 'bruno-id', name: 'Bruno', email: 'bruno@mail.com' };

describe('BFF Users', () => {
  const usersService = { get: jest.fn(), post: jest.fn(), put: jest.fn() };
  let app: INestApplication;

  beforeAll(async () => {
    process.env.JWT_SECRET = 'segredo-de-teste';
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(USERS_SERVICE)
      .useValue(usersService)
      .compile();
    app = module.createNestApplication();
    setupApp(app);
    await app.init();
  });

  beforeEach(() => jest.resetAllMocks());
  afterAll(() => app.close());

  const login = async (): Promise<string> => {
    usersService.post.mockResolvedValueOnce(ana);
    const response = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: ana.email, password: 'segredo1' })
      .expect(200);
    return response.body.accessToken;
  };

  it('valida o cadastro antes de chamar o serviço', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/users')
      .send({ name: ' ', email: 'x', password: '123' })
      .expect(400);

    expect(response.body.message.sort()).toEqual([
      'A senha deve ter entre 6 e 72 caracteres',
      'Informe o nome',
      'Informe um e-mail válido',
    ]);
    expect(usersService.post).not.toHaveBeenCalled();
  });

  it('repassa a recusa de credenciais', async () => {
    usersService.post.mockRejectedValueOnce(
      new HttpException({ statusCode: 401, message: 'E-mail ou senha inválidos' }, 401),
    );
    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: ana.email, password: 'errada' })
      .expect(401);
  });

  it('exige token nas rotas do usuário logado', async () => {
    await request(app.getHttpServer()).get('/api/users/me').expect(401);
    await request(app.getHttpServer())
      .get('/api/users/recipients')
      .set('Authorization', 'Bearer token-invalido')
      .expect(401);
  });

  it('atualiza sempre o usuário do token', async () => {
    const token = await login();
    usersService.put.mockResolvedValueOnce({ ...ana, name: 'Ana Lima' });

    await request(app.getHttpServer())
      .put('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ id: 'bruno-id', name: 'Ana Lima', email: ana.email })
      .expect(200);

    expect(usersService.put).toHaveBeenCalledWith('/users/ana-id', {
      name: 'Ana Lima',
      email: ana.email,
    });
  });

  it('lista os destinatários sem o próprio usuário e sem e-mail', async () => {
    const token = await login();
    usersService.get.mockResolvedValueOnce([ana, bruno]);

    const response = await request(app.getHttpServer())
      .get('/api/users/recipients')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body).toEqual([{ id: 'bruno-id', name: 'Bruno', account }]);
  });
});
