import { DadosPessoais } from './dados-pessoais.model';
import { InformacoesResidenciais } from './informacoes-residenciais.model';
import { InformacoesProfissionais } from './informacoes-profissionais.model';

export interface FormularioCompleto {
  dadosPessoais: DadosPessoais | null;
  informacoesResidenciais: InformacoesResidenciais | null;
  informacoesProfissionais: InformacoesProfissionais | null;
  currentStep: number;
}

