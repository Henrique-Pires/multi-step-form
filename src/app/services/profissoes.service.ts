import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProfissoesService {
  private profissoes: string[] = [
    'Engenheiro de Software',
    'Desenvolvedor Frontend',
    'Desenvolvedor Backend',
    'Cientista de Dados',
    'Analista de Dados',
    'Designer UX/UI',
    'Gerente de Projetos',
    'Analista de Sistemas',
    'Especialista em Marketing Digital',
    'Consultor Financeiro',
    'Médico',
    'Enfermeiro',
    'Professor',
    'Advogado',
    'Contador',
    'Arquiteto',
    'Jornalista',
    'Psicólogo',
    'Nutricionista',
    'Fisioterapeuta'
  ];

  constructor() { }

  getProfissoes(query: string): Observable<string[]> {
    const filteredProfissoes = this.profissoes.filter(profissao =>
      profissao.toLowerCase().includes(query.toLowerCase())
    );
    return of(filteredProfissoes);
  }
}

