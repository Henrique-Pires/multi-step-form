import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ProfissoesService } from './profissoes.service';

describe('ProfissoesService', () => {
  let service: ProfissoesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProfissoesService]
    });
    service = TestBed.inject(ProfissoesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have getProfissoes method', () => {
    expect(typeof service.getProfissoes).toBe('function');
  });

  it('should return observable of profissoes', () => {
    service.getProfissoes('').subscribe(profissoes => {
      expect(Array.isArray(profissoes)).toBeTruthy();
      expect(profissoes.length).toBeGreaterThan(0);
      expect(typeof profissoes[0]).toBe('string');
    });
  });

  it('should filter profissoes by query', () => {
    service.getProfissoes('Desenvolvedor').subscribe(profissoes => {
      expect(profissoes.length).toBeGreaterThan(0);
      profissoes.forEach(profissao => {
        expect(profissao.toLowerCase()).toContain('desenvolvedor');
      });
    });
  });

  it('should return empty array for non-matching query', () => {
    service.getProfissoes('XYZ123').subscribe(profissoes => {
      expect(profissoes.length).toBe(0);
    });
  });

  it('should be case insensitive', () => {
    service.getProfissoes('DESENVOLVEDOR').subscribe(profissoes => {
      expect(profissoes.length).toBeGreaterThan(0);
    });
  });
});
