import { styled } from '@linaria/react';
import { isNonEmptyString } from '@sniptt/guards';
import { doNotTranslate } from 'twenty-shared/i18n';
import { themeCssVariables } from 'twenty-ui/theme';

import { type ScEstadoConexao } from '@/sc/conexoes-de-ia/types/ConexoesDeIa';

const StyledEstado = styled.span`
  color: ${themeCssVariables.font.color.secondary};
  font-size: ${themeCssVariables.font.size.sm};
`;

const ROTULOS: Record<ScEstadoConexao['estado'], string> = {
  desconectado: doNotTranslate('Desconectado'),
  aguardando: doNotTranslate('Aguardando autorização'),
  conectado: doNotTranslate('Conectado'),
  erro: doNotTranslate('Erro'),
};

type ScEstadoDaConexaoProps = {
  estado: ScEstadoConexao;
};

export const ScEstadoDaConexao = ({ estado }: ScEstadoDaConexaoProps) => (
  <StyledEstado>
    {ROTULOS[estado.estado]}
    {isNonEmptyString(estado.detalhe) && ` · ${estado.detalhe}`}
  </StyledEstado>
);
