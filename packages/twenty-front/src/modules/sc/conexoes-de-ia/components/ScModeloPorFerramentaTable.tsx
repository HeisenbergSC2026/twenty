import { styled } from '@linaria/react';
import { useState } from 'react';
import { doNotTranslate } from 'twenty-shared/i18n';
import { isDefined } from 'twenty-shared/utils';
import { Button } from 'twenty-ui/primitives/input';
import { themeCssVariables } from 'twenty-ui/theme';

import {
  type ScCatalogo,
  type ScConexoes,
  type ScFerramenta,
  type ScItemDeRoteamento,
  type ScProvedorId,
} from '@/sc/conexoes-de-ia/types/ConexoesDeIa';
import {
  assinaturasApi,
  mensagemDoErro,
} from '@/sc/conexoes-de-ia/utils/assinaturasApi';
import { opcoesDeRoteamento } from '@/sc/conexoes-de-ia/utils/opcoesDeRoteamento';
import { Select } from '@/ui/input/components/Select';
import { Table } from '@/ui/layout/table/components/Table';
import { TableBody } from '@/ui/layout/table/components/TableBody';
import { TableCell } from '@/ui/layout/table/components/TableCell';
import { TableHeader } from '@/ui/layout/table/components/TableHeader';
import { TableRow } from '@/ui/layout/table/components/TableRow';

const GRID_COLUMNS = '1.4fr 140px 1fr 90px';

const StyledFerramenta = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${themeCssVariables.spacing[1]};
  padding: ${themeCssVariables.spacing[2]} 0;
`;

const StyledDescricao = styled.span`
  color: ${themeCssVariables.font.color.tertiary};
  font-size: ${themeCssVariables.font.size.sm};
`;

const StyledError = styled.span`
  color: ${themeCssVariables.font.color.danger};
  font-size: ${themeCssVariables.font.size.sm};
`;

type ScModeloPorFerramentaTableProps = {
  catalogo: ScCatalogo;
  conexoes: ScConexoes;
  itens: ScItemDeRoteamento[];
  onItensMudaram: () => Promise<void>;
  onItemSalvo: (item: ScItemDeRoteamento) => void;
};

export const ScModeloPorFerramentaTable = ({
  catalogo,
  conexoes,
  itens,
  onItensMudaram,
  onItemSalvo,
}: ScModeloPorFerramentaTableProps) => {
  const [erros, setErros] = useState<Record<string, string>>({});

  const executar = async (ferramenta: string, acao: () => Promise<void>) => {
    setErros(({ [ferramenta]: _, ...resto }) => resto);
    try {
      await acao();
    } catch (falha) {
      setErros((anteriores) => ({
        ...anteriores,
        [ferramenta]: mensagemDoErro(falha),
      }));
    }
  };

  const salvar = (ferramenta: string, provedor: ScProvedorId, modelo: string) =>
    executar(ferramenta, async () =>
      onItemSalvo(
        await assinaturasApi.salvarRoteamento(ferramenta, provedor, modelo),
      ),
    );

  const voltarAoPadrao = (ferramenta: string) =>
    executar(ferramenta, async () => {
      await assinaturasApi.voltarAoPadrao(ferramenta);
      await onItensMudaram();
    });

  const itemDa = (ferramenta: ScFerramenta): ScItemDeRoteamento =>
    itens.find((item) => item.ferramenta === ferramenta.id) ?? {
      ferramenta: ferramenta.id,
      provedor: ferramenta.padrao.provedor,
      modelo: ferramenta.padrao.modelo,
      padrao: true,
    };

  return (
    <Table>
      <TableRow gridTemplateColumns={GRID_COLUMNS}>
        <TableHeader>{doNotTranslate('Ferramenta')}</TableHeader>
        <TableHeader>{doNotTranslate('Provedor')}</TableHeader>
        <TableHeader>{doNotTranslate('Modelo')}</TableHeader>
        <TableHeader />
      </TableRow>
      <TableBody>
        {catalogo.ferramentas.map((ferramenta) => {
          const item = itemDa(ferramenta);
          const provedores = opcoesDeRoteamento({
            ferramenta,
            catalogo,
            conexoes,
            provedorAtual: item.provedor,
          });
          const modelos =
            catalogo.provedores.find(({ id }) => id === item.provedor)
              ?.modelos ?? [];
          const modelosComOAtual = modelos.includes(item.modelo)
            ? modelos
            : [item.modelo, ...modelos];

          return (
            <TableRow key={ferramenta.id} gridTemplateColumns={GRID_COLUMNS}>
              <TableCell height="auto">
                <StyledFerramenta>
                  <span>{ferramenta.rotulo}</span>
                  <StyledDescricao>{ferramenta.descricao}</StyledDescricao>
                  {isDefined(erros[ferramenta.id]) && (
                    <StyledError role="alert">
                      {erros[ferramenta.id]}
                    </StyledError>
                  )}
                </StyledFerramenta>
              </TableCell>
              <TableCell>
                <Select<string>
                  dropdownId={`sc-roteamento-provedor-${ferramenta.id}`}
                  value={item.provedor}
                  options={provedores.map(({ id, rotulo }) => ({
                    label: rotulo,
                    value: id,
                  }))}
                  onChange={(provedor) => {
                    const escolhido = catalogo.provedores.find(
                      ({ id }) => id === provedor,
                    );

                    if (isDefined(escolhido) && provedor !== item.provedor) {
                      salvar(
                        ferramenta.id,
                        escolhido.id,
                        escolhido.modelos[0] ?? '',
                      );
                    }
                  }}
                  fullWidth
                />
              </TableCell>
              <TableCell>
                <Select<string>
                  dropdownId={`sc-roteamento-modelo-${ferramenta.id}`}
                  value={item.modelo}
                  options={modelosComOAtual.map((modelo) => ({
                    label: modelo,
                    value: modelo,
                  }))}
                  onChange={(modelo) => {
                    if (modelo !== item.modelo) {
                      salvar(ferramenta.id, item.provedor, modelo);
                    }
                  }}
                  withSearchInput
                  fullWidth
                />
              </TableCell>
              <TableCell>
                {item.padrao ? (
                  <StyledDescricao>{doNotTranslate('Padrão')}</StyledDescricao>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => voltarAoPadrao(ferramenta.id)}
                  >
                    {doNotTranslate('Limpar')}
                  </Button>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
};
