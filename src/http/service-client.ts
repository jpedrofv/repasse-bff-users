import {
  BadGatewayException,
  HttpException,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';

const TIMEOUT_MS = 10_000;

/** Cliente HTTP dos serviços internos: repassa erros 4xx e esconde os detalhes dos 5xx. */
export class ServiceClient {
  private readonly logger = new Logger(ServiceClient.name);

  constructor(private readonly baseUrl: string) {}

  get<T>(path: string): Promise<T> {
    return this.request<T>('GET', path);
  }

  post<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>('POST', path, body);
  }

  put<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>('PUT', path, body);
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    let response: Response;
    try {
      response = await fetch(this.baseUrl + path, {
        method,
        headers: { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      this.logger.error(`${method} ${path} sem resposta: ${String(error)}`);
      throw new ServiceUnavailableException('Serviço indisponível, tente novamente em instantes');
    }

    const payload: any = await response.json().catch(() => undefined);
    if (response.ok) {
      return payload as T;
    }
    if (response.status >= 500) {
      this.logger.error(`${method} ${path} respondeu ${response.status}`);
      if (response.status === 503) {
        throw new ServiceUnavailableException('Serviço indisponível, tente novamente em instantes');
      }
      throw new BadGatewayException('Não foi possível concluir a operação');
    }
    const message = payload?.message ?? 'Não foi possível concluir a operação';
    throw new HttpException({ statusCode: response.status, message }, response.status);
  }
}
