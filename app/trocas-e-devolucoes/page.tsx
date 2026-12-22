import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { getCatalogSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Trocas e Devoluções", description: "Regras para arrependimento, trocas e produtos com defeito." };

export default async function ReturnsPage() {
  const settings = await getCatalogSettings();
  return <LegalPage settings={settings} eyebrow="Pós-venda" title="Trocas e Devoluções" introduction="Queremos resolver qualquer problema de forma clara, respeitando o Código de Defesa do Consumidor e as características de cada pedido.">
    <section><h2>1. Direito de arrependimento</h2><p>Nas compras realizadas pela internet, você pode comunicar a desistência em até 7 dias corridos contados do recebimento. Entre em contato dentro do prazo, informe o pedido e aguarde as instruções de devolução.</p></section>
    <section><h2>2. Condições da devolução</h2><p>Conserve o produto sem sinais de uso além da verificação necessária, com lacres, embalagem, acessórios e itens enviados. A loja orientará a forma de devolução. Depois do recebimento e conferência, o reembolso será providenciado pelo meio combinado no atendimento, respeitando os prazos da instituição financeira quando aplicável.</p></section>
    <section><h2>3. Produto com defeito ou divergente</h2><p>Se a fragrância chegar avariada, com vazamento ou diferente do pedido, envie fotos e a descrição do problema assim que possível. A análise e a solução observarão os prazos e alternativas previstos na legislação.</p></section>
    <section><h2>4. Produtos preparados sob demanda</h2><p>Kits ou apresentações personalizadas serão analisados considerando as especificações aprovadas e os direitos obrigatórios do consumidor. Esta política não exclui automaticamente o direito de arrependimento nem a responsabilidade por defeitos.</p></section>
    <section><h2>5. Troca de volume ou concentração</h2><p>Solicite a troca pelo canal de atendimento informando o número do pedido e a opção desejada. A troca por preferência depende da integridade dos lacres e da disponibilidade. Eventual diferença de preço será informada antes do novo envio.</p></section>
    <section><h2>6. Como solicitar</h2><p>Use o e-mail ou o canal de atendimento exibido no rodapé. Informe nome, identificação do pedido, motivo e, quando aplicável, fotografias do produto e da embalagem.</p></section>
  </LegalPage>;
}
