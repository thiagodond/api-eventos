const crypto = require('crypto');
const AppError = require('../utils/AppError');
const certificateRepository = require('../repositories/certificate.repository');
const subscriptionRepository = require('../repositories/subscription.repository');
const eventRepository = require('../repositories/event.repository');

// Garante que o ID da URL é um número inteiro positivo (evita /certificates/abc)
function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new AppError('ID inválido', 400);
  return id;
}

// Gera o código único do certificado, no formato CERT-2026-A1B2C3D4E5.
// O crypto.randomBytes cria uma parte aleatória segura, difícil de adivinhar.
// A coluna "code" da tabela também é UNIQUE, então o banco impede códigos repetidos.
function generateCode() {
  const random = crypto.randomBytes(5).toString('hex').toUpperCase();
  return `CERT-${new Date().getFullYear()}-${random}`;
}

async function getBySubscription(idParam, requester) {
  const subscriptionId = parseId(idParam);

  // Passo 1: a inscrição precisa existir (senão 404).
  // Certificado só existe para quem se inscreveu em um evento.
  const subscription = await subscriptionRepository.findById(subscriptionId);
  if (!subscription) throw new AppError('Inscrição não encontrada', 404);

  // Passo 2 (RBAC): USER só acessa certificados das SUAS inscrições.
  // Compara o dono da inscrição com o id que veio do TOKEN (não de algo enviado pelo cliente).
  // ADMIN e EDITOR não entram neste if e acessam qualquer certificado.
  if (requester.role === 'USER' && subscription.user_id !== requester.id) {
    throw new AppError('Você só pode acessar certificados das suas inscrições', 403);
  }

  // Passo 3: emissão "sob demanda".
  // Se o certificado já existe, devolve o mesmo (mesmo código).
  // Se ainda não existe, cria agora. Assim ele nunca é duplicado
  // (e a coluna subscription_id também é UNIQUE no banco).
  let certificate = await certificateRepository.findBySubscriptionId(subscriptionId);
  if (!certificate) {
    await certificateRepository.create(subscriptionId, generateCode());
    certificate = await certificateRepository.findBySubscriptionId(subscriptionId);
  }

  // Busca o evento para pegar a carga horária, que vai no texto do certificado
  const event = await eventRepository.findById(subscription.event_id);

  // Resposta em JSON, como pede o enunciado. Traz os dados do certificado,
  // do participante, do evento e o texto pronto para exibição ou impressão.
  return {
    certificate: {
      id: certificate.id,
      code: certificate.code,
      issued_at: certificate.issued_at,
    },
    participant: {
      id: subscription.user_id,
      name: subscription.user_name,
      email: subscription.user_email,
    },
    event: {
      id: event.id,
      title: event.title,
      event_date: event.event_date,
      workload_hours: event.workload_hours,
    },
    text: `Certificamos que ${subscription.user_name} participou do evento "${event.title}", com carga horária de ${event.workload_hours} horas.`,
  };
}

module.exports = { getBySubscription };