import type { CatalogSettings } from "@/types/catalog";
import { LegalArticle, SupplierDetails } from "@/components/legal-page";

export function PrivacyArticle({ settings }: { settings: CatalogSettings }) {
  return <LegalArticle eyebrow="Seus dados" title="Política de Privacidade" introduction="Esta política explica quais dados a Rt Imports utiliza, por que eles são necessários e como você pode exercer seus direitos.">
    <section><h2>1. Quem controla os dados</h2><p>A responsável pelo tratamento dos dados coletados neste catálogo é a operação identificada abaixo.</p><SupplierDetails settings={settings} /></section>
    <section><h2>2. Dados tratados</h2><p>Ao solicitar um pedido, a mensagem enviada ao WhatsApp pode conter fragrância, concentração, volume, variação, quantidade, valor estimado e observações fornecidas por você. A infraestrutura também pode gerar registros técnicos de segurança, como data, horário, endereço IP e informações do navegador.</p></section>
    <section><h2>3. Para que usamos os dados</h2><p>Usamos os dados para responder ao atendimento, confirmar disponibilidade, combinar pagamento e entrega, acompanhar o pedido, prevenir fraude, cumprir obrigações legais e exercer direitos em processos administrativos ou judiciais.</p></section>
    <section><h2>4. Bases legais</h2><p>O tratamento pode ocorrer para executar o contrato ou procedimentos solicitados antes da compra, cumprir obrigação legal ou regulatória, prevenir fraude, proteger o crédito e atender interesses legítimos compatíveis com a relação comercial. Quando a lei exigir consentimento, ele será solicitado de forma específica.</p></section>
    <section><h2>5. Com quem os dados podem ser compartilhados</h2><p>Utilizamos fornecedores necessários à operação: Supabase para banco de dados, autenticação e arquivos; Vercel para hospedagem e entrega do site; e WhatsApp ou Instagram quando você optar por esses canais. Cada fornecedor trata dados conforme suas próprias políticas e responsabilidades.</p></section>
    <section><h2>6. Pagamentos</h2><p>O site não coleta dados de cartão nem processa pagamentos nesta fase. A forma de pagamento será combinada durante o atendimento. Nunca envie senhas, códigos de confirmação ou dados completos de cartão por WhatsApp.</p></section>
    <section><h2>7. Cookies e registros técnicos</h2><p>O catálogo não utiliza cookies publicitários próprios. Cookies estritamente necessários podem ser usados na área administrativa e pelos serviços de infraestrutura. Ao acessar páginas externas, como WhatsApp ou Instagram, aplicam-se as regras desses serviços.</p></section>
    <section><h2>8. Retenção e segurança</h2><p>Os dados são mantidos pelo período necessário para atender o pedido, prestar suporte, cumprir obrigações fiscais, consumeristas e de prevenção a fraude, e resguardar direitos. Aplicamos controles de acesso e medidas técnicas proporcionais ao serviço, embora nenhum sistema seja absolutamente imune a incidentes.</p></section>
    <section><h2>9. Seus direitos</h2><p>Você pode solicitar confirmação do tratamento, acesso, correção, informação sobre compartilhamentos, portabilidade quando aplicável, revisão de decisões automatizadas e eliminação, anonimização ou bloqueio de dados tratados em desconformidade, observadas as hipóteses legais de conservação.</p></section>
    <section><h2>10. Contato</h2><p>Para dúvidas ou solicitações sobre dados pessoais, use {settings.contactEmail ? <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a> : "o canal de atendimento informado no rodapé"}. Poderemos confirmar sua identidade antes de atender solicitações que envolvam dados pessoais.</p></section>
  </LegalArticle>;
}


export function TermsArticle({ settings }: { settings: CatalogSettings }) {
  return <LegalArticle eyebrow="Condições da loja" title="Termos de Uso e Compra" introduction="Ao navegar no catálogo ou solicitar um pedido pelo WhatsApp, você concorda com estas condições e com as informações confirmadas durante o atendimento.">
    <section><h2>1. Identificação da loja</h2><SupplierDetails settings={settings} /></section>
    <section><h2>2. Catálogo e disponibilidade</h2><p>As imagens procuram representar os produtos com fidelidade, mas cores e proporções podem variar conforme tela, iluminação e apresentação. Marca, família olfativa, concentração, volume e disponibilidade são os informados na página de cada fragrância e podem ser atualizados antes de uma nova compra.</p></section>
    <section><h2>3. Informações olfativas</h2><p>Famílias, acordes e notas descrevem a percepção geral da fragrância. Desempenho e evolução podem variar conforme pele, clima, aplicação e conservação. Marcas pertencem aos seus respectivos titulares; a loja informa vínculos e procedência quando aplicável.</p></section>
    <section><h2>4. Preço e formação do pedido</h2><p>A vitrine mostra o menor preço disponível com a expressão “A partir de”. Ao enviar a solicitação pelo WhatsApp, concentração, volume, quantidade, disponibilidade, entrega e valor final serão confirmados pela equipe antes do pagamento.</p></section>
    <section><h2>5. Pagamento</h2><p>O site não recebe pagamentos nesta fase. A forma de pagamento será combinada exclusivamente pelo canal oficial de atendimento. Não envie senhas, códigos de confirmação ou dados completos de cartão por mensagem.</p></section>
    <section><h2>6. Preparação e atendimento</h2><p>Produtos, kits ou embalagens preparados sob demanda podem ter prazo informado durante o atendimento. Detalhes de apresentação para presente devem ser confirmados pelos canais oficiais antes da preparação.</p></section>
    <section><h2>7. Uso do site</h2><p>Não é permitido tentar acessar áreas restritas, interferir na segurança, automatizar compras abusivas, copiar conteúdo protegido ou usar o catálogo para fins ilícitos. Conteúdo, marca, fotografias e criações permanecem protegidos pela legislação aplicável.</p></section>
    <section><h2>8. Cancelamentos, trocas e entrega</h2><p>As regras de arrependimento, troca, defeito e entrega estão nas páginas específicas do rodapé e integram estes termos. Nenhuma disposição limita direitos obrigatórios previstos na legislação brasileira.</p></section>
    <section><h2>9. Atualizações e contato</h2><p>Estes termos podem ser atualizados para refletir mudanças operacionais ou legais. A versão aplicável ao pedido será a disponível na data da compra. Dúvidas podem ser enviadas pelo canal de atendimento informado no rodapé.</p></section>
  </LegalArticle>;
}


export function ReturnsArticle() {
  return <LegalArticle eyebrow="Pós-venda" title="Trocas e Devoluções" introduction="Queremos resolver qualquer problema de forma clara, respeitando o Código de Defesa do Consumidor e as características de cada pedido.">
    <section><h2>1. Direito de arrependimento</h2><p>Nas compras realizadas pela internet, você pode comunicar a desistência em até 7 dias corridos contados do recebimento. Entre em contato dentro do prazo, informe o pedido e aguarde as instruções de devolução.</p></section>
    <section><h2>2. Condições da devolução</h2><p>Conserve o produto sem sinais de uso além da verificação necessária, com lacres, embalagem, acessórios e itens enviados. A loja orientará a forma de devolução. Depois do recebimento e conferência, o reembolso será providenciado pelo meio combinado no atendimento, respeitando os prazos da instituição financeira quando aplicável.</p></section>
    <section><h2>3. Produto com defeito ou divergente</h2><p>Se a fragrância chegar avariada, com vazamento ou diferente do pedido, envie fotos e a descrição do problema assim que possível. A análise e a solução observarão os prazos e alternativas previstos na legislação.</p></section>
    <section><h2>4. Produtos preparados sob demanda</h2><p>Kits ou apresentações personalizadas serão analisados considerando as especificações aprovadas e os direitos obrigatórios do consumidor. Esta política não exclui automaticamente o direito de arrependimento nem a responsabilidade por defeitos.</p></section>
    <section><h2>5. Troca de volume ou concentração</h2><p>Solicite a troca pelo canal de atendimento informando o número do pedido e a opção desejada. A troca por preferência depende da integridade dos lacres e da disponibilidade. Eventual diferença de preço será informada antes do novo envio.</p></section>
    <section><h2>6. Como solicitar</h2><p>Use o e-mail ou o canal de atendimento exibido no rodapé. Informe nome, identificação do pedido, motivo e, quando aplicável, fotografias do produto e da embalagem.</p></section>
  </LegalArticle>;
}


export function DeliveryArticle() {
  return <LegalArticle eyebrow="Seu pedido" title="Política de Entrega" introduction="O prazo total pode incluir produção e transporte. As condições concretas serão confirmadas com o cliente antes do envio.">
    <section><h2>1. Confirmação do pedido</h2><p>A preparação começa após a confirmação do pagamento e, quando houver apresentação especial, após a aprovação das informações necessárias. Acompanhamentos internos como “em preparação”, “pronto” e “entregue” podem ser atualizados pela equipe.</p></section>
    <section><h2>2. Prazo de preparação</h2><p>O prazo depende do estoque, da quantidade e da apresentação escolhida. A estimativa específica será informada no atendimento do pedido. Alterações solicitadas depois da aprovação podem exigir novo prazo.</p></section>
    <section><h2>3. Modalidade e custo de entrega</h2><p>Retirada, transportadora, entrega local ou envio postal serão combinados conforme o endereço e a disponibilidade. Eventuais custos e a previsão de transporte serão informados antes da confirmação da modalidade.</p></section>
    <section><h2>4. Endereço e recebimento</h2><p>Confira os dados de entrega informados no atendimento. Se houver erro, avise antes do envio. Uma nova remessa causada por endereço incorreto, ausência ou recusa injustificada poderá depender do pagamento de novo frete, quando permitido.</p></section>
    <section><h2>5. Atraso, extravio ou avaria</h2><p>Se o prazo informado terminar sem entrega, entre em contato para que a loja acompanhe o transporte. Em caso de embalagem violada ou avaria, registre fotografias e comunique o problema para análise e solução.</p></section>
  </LegalArticle>;
}
