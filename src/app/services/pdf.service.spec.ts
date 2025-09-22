import { TestBed } from '@angular/core/testing';
import { PdfService } from './pdf.service';

describe('PdfService', () => {
  let service: PdfService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PdfService]
    });
    service = TestBed.inject(PdfService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have exportarPdfVisual method', () => {
    expect(typeof service.exportarPdfVisual).toBe('function');
  });

  it('should have exportarPdfEstruturado method', () => {
    expect(typeof service.exportarPdfEstruturado).toBe('function');
  });

  it('should handle missing element in exportarPdfVisual', async () => {
    // Mock document.getElementById to return null
    spyOn(document, 'getElementById').and.returnValue(null);

    await expectAsync(service.exportarPdfVisual('non-existent-id'))
      .toBeRejectedWithError('Elemento com ID \'non-existent-id\' não encontrado');
  });

  it('should handle valid formulario data in exportarPdfEstruturado', async () => {
    const mockFormulario = {
      dadosPessoais: {
        nomeCompleto: 'João Silva',
        dataNascimento: '21/09/1990',
        cpf: '111.444.777-35',
        telefone: '(11) 98765-4321'
      },
      informacoesResidenciais: {
        cep: '01310-100',
        endereco: 'Avenida Paulista, 123',
        bairro: 'Bela Vista',
        cidade: 'São Paulo',
        estado: 'SP'
      },
      informacoesProfissionais: {
        profissao: 'Desenvolvedor',
        empresa: 'Google Inc',
        salario: 5000
      },
      currentStep: 4
    };

    // This test just ensures the method can be called without throwing
    try {
      await service.exportarPdfEstruturado(mockFormulario);
      expect(true).toBe(true); // Test passes if no error is thrown
    } catch (error) {
      fail('Method should not throw an error');
    }
  });

  it('should handle missing formulario data gracefully', async () => {
    const incompleteFormulario = {
      dadosPessoais: null,
      informacoesResidenciais: null,
      informacoesProfissionais: null,
      currentStep: 1
    };

    // This test ensures the method handles null data gracefully
    try {
      await service.exportarPdfEstruturado(incompleteFormulario);
      expect(true).toBe(true); // Test passes if no error is thrown
    } catch (error) {
      fail('Method should not throw an error');
    }
  });
});
