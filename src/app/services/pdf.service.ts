import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { FormularioCompleto } from '../models/formulario-completo.model';

@Injectable({ providedIn: 'root' })
export class PdfService {

  constructor() { }

  async exportarPdfVisual(elementId: string, filename: string = 'resumo-visual.pdf'): Promise<void> {
    try {
      const originalElement = document.getElementById(elementId);

      if (!originalElement) {
        throw new Error(`Elemento com ID '${elementId}' não encontrado`);
      }

      const cleanElement = this.criarElementoLimpoParaPdf(originalElement, elementId);

      await new Promise(resolve => setTimeout(resolve, 100));


      const canvas = await html2canvas(cleanElement, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
        removeContainer: true,
        imageTimeout: 10000,
        ignoreElements: (element) => {
          return element.tagName === 'SCRIPT' || element.tagName === 'STYLE';
        }
      });

      document.body.removeChild(cleanElement);


      const imgData = canvas.toDataURL('image/png', 0.92);
      const pdf = new jsPDF('p', 'mm', 'a4');

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const usableWidth = pdfWidth - (margin * 2);
      const usableHeight = pdfHeight - (margin * 2);

      const imgAspectRatio = canvas.width / canvas.height;

      let finalWidth, finalHeight;

      if (imgAspectRatio > (usableWidth / usableHeight)) {
        finalWidth = usableWidth;
        finalHeight = finalWidth / imgAspectRatio;
      } else {
        finalHeight = usableHeight;
        finalWidth = finalHeight * imgAspectRatio;
      }

      const x = (pdfWidth - finalWidth) / 2;
      const y = (pdfHeight - finalHeight) / 2;

      pdf.addImage(imgData, 'PNG', x, y, finalWidth, finalHeight);

      pdf.save(filename);

    } catch (error) {
      const tempElement = document.getElementById(elementId + '-pdf-temp');
      if (tempElement) {
        document.body.removeChild(tempElement);
      }
      throw error;
    }
  }

  exportarPdfEstruturado(formulario: FormularioCompleto, filename: string = 'resumo-estruturado.pdf'): void {
    try {

      const doc = new jsPDF('p', 'mm', 'a4');
      const margemEsquerda = 20;
      const margemDireita = 20;
      const larguraPagina = doc.internal.pageSize.getWidth();
      const larguraUtil = larguraPagina - margemEsquerda - margemDireita;
      let y = 20;

      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('FORMULÁRIO DE CADASTRO', margemEsquerda, y);
      y += 15;

      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.5);
      doc.line(margemEsquerda, y, larguraPagina - margemDireita, y);
      y += 15;

    if (formulario.dadosPessoais) {
        y = this.adicionarSecaoPdf(doc, 'DADOS PESSOAIS', y, margemEsquerda);

        const dadosPessoais = [
          { label: 'Nome Completo', valor: formulario.dadosPessoais.nomeCompleto },
          { label: 'Data de Nascimento', valor: formulario.dadosPessoais.dataNascimento },
          { label: 'CPF', valor: formulario.dadosPessoais.cpf },
          { label: 'Telefone', valor: formulario.dadosPessoais.telefone }
        ];

        y = this.adicionarCamposPdf(doc, dadosPessoais, y, margemEsquerda);
      y += 10;
    }

    if (formulario.informacoesResidenciais) {
        y = this.adicionarSecaoPdf(doc, 'INFORMAÇÕES RESIDENCIAIS', y, margemEsquerda);

        const dadosResidenciais = [
          { label: 'CEP', valor: formulario.informacoesResidenciais.cep },
          { label: 'Endereço', valor: formulario.informacoesResidenciais.endereco },
          { label: 'Bairro', valor: formulario.informacoesResidenciais.bairro },
          { label: 'Cidade', valor: formulario.informacoesResidenciais.cidade },
          { label: 'Estado', valor: formulario.informacoesResidenciais.estado }
        ];

        y = this.adicionarCamposPdf(doc, dadosResidenciais, y, margemEsquerda);
      y += 10;
    }

    if (formulario.informacoesProfissionais) {
        y = this.adicionarSecaoPdf(doc, 'INFORMAÇÕES PROFISSIONAIS', y, margemEsquerda);

        const dadosProfissionais = [
          { label: 'Profissão', valor: formulario.informacoesProfissionais.profissao },
          { label: 'Empresa', valor: formulario.informacoesProfissionais.empresa },
          { label: 'Salário', valor: `R$ ${formulario.informacoesProfissionais.salario.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` }
        ];

        y = this.adicionarCamposPdf(doc, dadosProfissionais, y, margemEsquerda);
      }

      const dataAtual = new Date().toLocaleDateString('pt-BR');
      const horaAtual = new Date().toLocaleTimeString('pt-BR');

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(128, 128, 128);
      doc.text(`Documento gerado em ${dataAtual} às ${horaAtual}`, margemEsquerda, doc.internal.pageSize.getHeight() - 10);

    doc.save(filename);
    } catch (error) {
      throw error;
    }
  }


  private criarElementoLimpoParaPdf(originalElement: HTMLElement, elementId: string): HTMLElement {
    const clonedElement = originalElement.cloneNode(true) as HTMLElement;
    clonedElement.id = elementId + '-pdf-temp';

    this.aplicarEstilosInline(clonedElement);

    clonedElement.style.position = 'fixed';
    clonedElement.style.top = '-9999px';
    clonedElement.style.left = '-9999px';
    clonedElement.style.zIndex = '-1000';

    document.body.appendChild(clonedElement);

    return clonedElement;
  }

  private aplicarEstilosInline(element: HTMLElement): void {
    const classesToRemove = ['mat-', 'cdk-', 'ng-'];
    const currentClasses = element.className.split(' ');
    const filteredClasses = currentClasses.filter(cls =>
      !classesToRemove.some(remove => cls.startsWith(remove))
    );
    element.className = filteredClasses.join(' ');

    this.resetarEstilosProblematicos(element);

    element.style.cssText += `
      font-family: 'Roboto', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
      color: #333333 !important;
      background-color: #ffffff !important;
      padding: 20px !important;
      line-height: 1.5 !important;
      box-sizing: border-box !important;
    `;

    const allElements = element.querySelectorAll('*');
    allElements.forEach((el: Element) => {
      const htmlEl = el as HTMLElement;

      const currentClasses = htmlEl.className.split(' ');
      const filteredClasses = currentClasses.filter(cls =>
        !classesToRemove.some(remove => cls.startsWith(remove))
      );
      htmlEl.className = filteredClasses.join(' ');

      const tagName = htmlEl.tagName.toLowerCase();
      if (tagName === 'h1' || tagName === 'h2' || tagName === 'h3' ||
          htmlEl.getAttribute('mat-card-title') !== null) {
        htmlEl.style.cssText += `
          font-weight: bold !important;
          color: #1976d2 !important;
          margin: 16px 0 8px 0 !important;
          font-family: 'Roboto', sans-serif !important;
        `;
      } else if (tagName === 'button') {
        const buttonText = htmlEl.textContent?.toLowerCase() || '';
        let buttonColor = '#1976d2';

        if (buttonText.includes('finalizar')) {
          buttonColor = '#4caf50';
        } else if (buttonText.includes('reiniciar')) {
          buttonColor = '#f44336';
        } else if (buttonText.includes('visual')) {
          buttonColor = '#ff9800';
        } else if (buttonText.includes('estruturado')) {
          buttonColor = '#9c27b0';
        } else if (buttonText.includes('editar')) {
          buttonColor = '#2196f3';
        }

        htmlEl.style.cssText = `
          background-color: ${buttonColor} !important;
          color: #ffffff !important;
          border: none !important;
          padding: 8px 16px !important;
          border-radius: 4px !important;
          margin: 4px !important;
          font-size: 14px !important;
          font-family: 'Roboto', sans-serif !important;
          font-weight: 500 !important;
          text-transform: none !important;
          letter-spacing: normal !important;
          line-height: 1.4 !important;
          display: inline-block !important;
          min-width: auto !important;
          max-width: none !important;
          width: auto !important;
          height: auto !important;
          box-sizing: border-box !important;
        `;
      } else if (tagName === 'strong' || tagName === 'b') {
        htmlEl.style.cssText += `
          font-weight: bold !important;
          color: #1565c0 !important;
        `;
      } else {
        htmlEl.style.cssText += `
          color: #333333 !important;
          font-family: 'Roboto', sans-serif !important;
        `;

        if (htmlEl.tagName.toLowerCase() === 'mat-card-actions' ||
            htmlEl.classList.contains('mat-card-actions')) {
          htmlEl.style.cssText += `
            display: flex !important;
            gap: 8px !important;
            flex-wrap: wrap !important;
          `;
        }
      }
    });
  }

  private resetarEstilosProblematicos(element: HTMLElement): void {
    const allElements = element.querySelectorAll('*');
    allElements.forEach((el: Element) => {
      const htmlEl = el as HTMLElement;

      if (htmlEl.tagName.toLowerCase() === 'button') {
        htmlEl.style.cssText = `
          all: unset !important;
          display: inline-block !important;
          cursor: pointer !important;
        `;
      } else {
        htmlEl.style.removeProperty('width');
        htmlEl.style.removeProperty('height');
        htmlEl.style.removeProperty('min-width');
        htmlEl.style.removeProperty('max-width');
        htmlEl.style.removeProperty('min-height');
        htmlEl.style.removeProperty('max-height');
        htmlEl.style.removeProperty('transform');
        htmlEl.style.removeProperty('position');
      }
    });
  }

  private adicionarSecaoPdf(doc: jsPDF, titulo: string, y: number, margemEsquerda: number): number {
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(44, 62, 80);
    doc.text(titulo, margemEsquerda, y);

    y += 3;
    doc.setDrawColor(52, 152, 219);
    doc.setLineWidth(0.3);
    doc.line(margemEsquerda, y, margemEsquerda + 60, y);

    return y + 8;
  }

  private adicionarCamposPdf(doc: jsPDF, campos: {label: string, valor: string}[], y: number, margemEsquerda: number): number {
    doc.setFontSize(11);

    campos.forEach(campo => {
      if (campo.valor) {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 0, 0);
        doc.text(`${campo.label}:`, margemEsquerda, y);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(64, 64, 64);
        doc.text(campo.valor, margemEsquerda + 45, y);

        y += 7;
      }
    });

    return y;
  }
}
