import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { FormularioCompleto } from '../models/formulario-completo.model';
import { selectFormularioCompleto } from '../store/form.selectors';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { goToStep, resetForm } from '../store/form.actions';
import { FormularioService } from '../services/formulario.service';
import { PdfService } from '../services/pdf.service';

@Component({
  selector: 'app-resumo',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule],
  templateUrl: './resumo.html',
  styleUrl: './resumo.scss',
})
export class ResumoComponent implements OnInit {
  formulario$!: Observable<FormularioCompleto>;

  constructor(private store: Store, private formularioService: FormularioService, private pdfService: PdfService) {}

  ngOnInit(): void {
    this.formulario$ = this.store.select(selectFormularioCompleto);
  }

  editarEtapa(step: number): void {
    this.store.dispatch(goToStep({ step }));
  }

  reiniciarFormulario(): void {
    this.formularioService.clearFormState();
  }

  finalizarCadastro(): void {
    alert('Cadastro finalizado com sucesso!');
  }

  async exportarPdfVisual(): Promise<void> {
    try {
      const element = document.getElementById('resumo-content');
      if (element) {
        await this.pdfService.exportarPdfVisual('resumo-content');
        alert('📸 PDF Visual exportado com sucesso!\n\nEste PDF contém uma imagem fiel do formulário, preservando cores, fontes e layout original.');
      } else {
        alert('❌ Erro: Não foi possível encontrar o conteúdo para exportar.');
      }
    } catch (error) {
      alert('❌ Erro ao exportar PDF visual. Verifique o console para mais detalhes.');
    }
  }

  exportarPdfEstruturado(): void {
    try {
      this.formulario$.subscribe(formulario => {
        if (formulario) {
          this.pdfService.exportarPdfEstruturado(formulario);
          alert('📋 PDF Estruturado exportado com sucesso!\n\nEste PDF contém os dados organizados de forma profissional e é ideal para arquivamento.');
        } else {
          alert('❌ Erro: Dados do formulário não encontrados.');
        }
      }).unsubscribe();
    } catch (error) {
      alert('❌ Erro ao exportar PDF estruturado. Verifique o console para mais detalhes.');
    }
  }
}
