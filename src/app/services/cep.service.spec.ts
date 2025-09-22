import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { CepService } from './cep.service';

describe('CepService', () => {
  let service: CepService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CepService]
    });
    service = TestBed.inject(CepService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch CEP data successfully', () => {
    const mockCepData = {
      cep: '01310-100',
      logradouro: 'Avenida Paulista',
      complemento: 'lado ímpar',
      bairro: 'Bela Vista',
      localidade: 'São Paulo',
      uf: 'SP',
      ibge: '3550308',
      gia: '1004',
      ddd: '11',
      siafi: '7107'
    };

    service.buscarCep('01310100').subscribe(data => {
      expect(data).toEqual(mockCepData);
    });

    const req = httpMock.expectOne('https://viacep.com.br/ws/01310100/json/');
    expect(req.request.method).toBe('GET');
    req.flush(mockCepData);
  });

  it('should handle CEP not found', () => {
    const mockErrorResponse = { erro: true };

    service.buscarCep('12345678').subscribe(data => {
      expect(data).toEqual(mockErrorResponse);
    });

    const req = httpMock.expectOne('https://viacep.com.br/ws/12345678/json/');
    expect(req.request.method).toBe('GET');
    req.flush(mockErrorResponse);
  });

  it('should handle HTTP error', () => {
    const errorMessage = 'Http failure response for https://viacep.com.br/ws/12345678/json/: 404 Not Found';

    service.buscarCep('12345678').subscribe({
      next: () => fail('should have failed with 404 error'),
      error: (error) => {
        expect(error.status).toBe(404);
      }
    });

    const req = httpMock.expectOne('https://viacep.com.br/ws/12345678/json/');
    req.flush('Not Found', { status: 404, statusText: 'Not Found' });
  });

  it('should format CEP correctly in URL', () => {
    service.buscarCep('01310-100').subscribe();

    const req = httpMock.expectOne('https://viacep.com.br/ws/01310-100/json/');
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('should handle empty CEP', () => {
    service.buscarCep('').subscribe();

    const req = httpMock.expectOne('https://viacep.com.br/ws//json/');
    expect(req.request.method).toBe('GET');
    req.flush({});
  });

  it('should handle network timeout', () => {
    service.buscarCep('01310100').subscribe({
      next: () => fail('should have failed with timeout error'),
      error: (error) => {
        expect(error.constructor.name).toBe('HttpErrorResponse');
      }
    });

    const req = httpMock.expectOne('https://viacep.com.br/ws/01310100/json/');
    req.error(new ProgressEvent('timeout'), { status: 0, statusText: 'timeout' });
  });
});
