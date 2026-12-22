import type { Metadata } from "next";
import { LegalPage, SupplierDetails } from "@/components/legal-page";
import { getCatalogSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Termos de Uso e Compra", description: "Condições de navegação, pedidos e compras no catálogo Rt Imports." };

export default async function TermsPage() {
  const settings = await getCatalogSettings();
  return <LegalPage settings={settings} eyebrow="Condições da loja" title="Termos de Uso e Compra" introduction="Ao navegar no catálogo ou solicitar um pedido pelo WhatsApp, você concorda com estas condições e com as informações confirmadas durante o atendimento.">
    <section><h2>1. Identificação da loja</h2><SupplierDetails settings={settings} /></section>
    <section><h2>2. Catálogo e disponibilidade</h2><p>As imagens procuram representar os produtos com fidelidade, mas cores e proporções podem variar conforme tela, iluminação e apresentação. Marca, família olfativa, concentração, volume e disponibilidade são os informados na página de cada fragrância e podem ser atualizados antes de uma nova compra.</p></section>
    <section><h2>3. Informações olfativas</h2><p>Famílias, acordes e notas descrevem a percepção geral da fragrância. Desempenho e evolução podem variar conforme pele, clima, aplicação e conservação. Marcas pertencem aos seus respectivos titulares; a loja informa vínculos e procedência quando aplicável.</p></section>
    <section><h2>4. Preço e formação do pedido</h2><p>A vitrine mostra o menor preço disponível com a expressão “A partir de”. Ao enviar a solicitação pelo WhatsApp, concentração, volume, quantidade, disponibilidade, entrega e valor final serão confirmados pela equipe antes do pagamento.</p></section>
    <section><h2>5. Pagamento</h2><p>O site não recebe pagamentos nesta fase. A forma de pagamento será combinada exclusivamente pelo canal oficial de atendimento. Não envie senhas, códigos de confirmação ou dados completos de cartão por mensagem.</p></section>
    <section><h2>6. Preparação e atendimento</h2><p>Produtos, kits ou embalagens preparados sob demanda podem ter prazo informado durante o atendimento. Detalhes de apresentação para presente devem ser confirmados pelos canais oficiais antes da preparação.</p></section>
    <section><h2>7. Uso do site</h2><p>Não é permitido tentar acessar áreas restritas, interferir na segurança, automatizar compras abusivas, copiar conteúdo protegido ou usar o catálogo para fins ilícitos. Conteúdo, marca, fotografias e criações permanecem protegidos pela legislação aplicável.</p></section>
    <section><h2>8. Cancelamentos, trocas e entrega</h2><p>As regras de arrependimento, troca, defeito e entrega estão nas páginas específicas do rodapé e integram estes termos. Nenhuma disposição limita direitos obrigatórios previstos na legislação brasileira.</p></section>
    <section><h2>9. Atualizações e contato</h2><p>Estes termos podem ser atualizados para refletir mudanças operacionais ou legais. A versão aplicável ao pedido será a disponível na data da compra. Dúvidas podem ser enviadas pelo canal de atendimento informado no rodapé.</p></section>
  </LegalPage>;
}
