const mongoose = require('mongoose');
const Organizacao = require('../models/Organizacao');
const MembroOrganizacao = require('../models/MembroOrganizacao');
const avatarService = require('./avatarService');
const Usuario = require('../models/Usuario');

const criarOrganizacao = async (nome, usuarioId) => {
  const session = await mongoose.startSession();

  try {
    let organizacaoCriada;

    await session.withTransaction(async () => {
      const [organizacao] = await Organizacao.create(
        [
          {
            nome,
          },
        ],
        { session }
      );

      await MembroOrganizacao.create(
        [
          {
            usuario: usuarioId,
            organizacao: organizacao._id,
            perfil: 'Administrador',
          },
        ],
        { session }
      );

      organizacaoCriada = organizacao;
    });

    return organizacaoCriada;
  } finally {
    await session.endSession();
  }
};

const buscarOrganizacaoPorId = async (
  organizacaoId,
  usuarioId
) => {
  const membro = await MembroOrganizacao.findOne({
    usuario: usuarioId,
    organizacao: organizacaoId,
  });

  if (!membro) {
    const erro = new Error(
      'Usuário não possui acesso a esta organização.'
    );

    erro.status = 403;
    throw erro;
  }

  return Organizacao.findById(organizacaoId);
};

const validarAdmin = async (
  organizacaoId,
  usuarioId
) => {
  const membro = await MembroOrganizacao.findOne({
    usuario: usuarioId,
    organizacao: organizacaoId,
  });

  if (!membro || membro.perfil !== 'Administrador') {
    const erro = new Error(
      'Usuário não possui permissão de administrador nesta organização.'
    );

    erro.status = 403;
    throw erro;
  }

  return membro;
};

const validarAdminOuModerador = async (
  organizacaoId,
  usuarioId
) => {
  const membro = await MembroOrganizacao.findOne({
    usuario: usuarioId,
    organizacao: organizacaoId,
  });

  if (
    !membro ||
    (membro.perfil !== 'Administrador' &&
      membro.perfil !== 'Moderador')
  ) {
    const erro = new Error(
      'Usuário não possui permissão para realizar esta ação.'
    );

    erro.status = 403;
    throw erro;
  }

  return membro;
};

const validarMembro = async (
  organizacaoId,
  usuarioId
) => {
  const membro = await MembroOrganizacao.findOne({
    usuario: usuarioId,
    organizacao: organizacaoId,
  });

  if (!membro) {
    const erro = new Error(
      'Usuário não possui acesso a esta organização.'
    );

    erro.status = 403;
    throw erro;
  }

  return membro;
};

const adicionarMembro = async (
  organizacaoId,
  usuarioId,
  emailMembro,
  perfil
) => {
  await validarAdminOuModerador(
    organizacaoId,
    usuarioId
  );

  const usuarioValido = await Usuario.findOne({
    email: emailMembro,
  });

  if (!usuarioValido) {
    const erro = new Error(
      'Usuário não encontrado.'
    );

    erro.status = 404;
    throw erro;
  }

  const membroExistente =
    await MembroOrganizacao.findOne({
      organizacao: organizacaoId,
      usuario: usuarioValido._id,
    });

  if (membroExistente) {
    const erro = new Error(
      'Usuário já é membro desta organização.'
    );

    erro.status = 400;
    throw erro;
  }

  const novoMembro = new MembroOrganizacao({
    organizacao: organizacaoId,
    usuario: usuarioValido._id,
    perfil,
  });

  await novoMembro.save();

  return novoMembro;
};

const listarMembros = async (
  organizacaoId,
  usuarioId
) => {
  await validarMembro(
    organizacaoId,
    usuarioId
  );

  const membros = await MembroOrganizacao.find({
    organizacao: organizacaoId,
  })
    .populate('usuario', 'nome email avatar')
    .exec();

  return await Promise.all(
    membros.map(async membro => {
      const dados = membro.toObject();

      if (dados.usuario) {
        dados.usuario.avatarUrl = await avatarService.obterUrlAvatar(
          dados.usuario
        );
        delete dados.usuario.avatar;
      }

      return dados;
    })
  );
};

const editarMembro = async (
  organizacaoId,
  usuarioId,
  membroId,
  novoPerfil
) => {
  await validarAdminOuModerador(
    organizacaoId,
    usuarioId
  );

  const membro = await MembroOrganizacao.findOne({
    _id: membroId,
    organizacao: organizacaoId,
  });

  if (!membro) {
    const erro = new Error(
      'Membro não encontrado nesta organização.'
    );

    erro.status = 404;
    throw erro;
  }

  membro.perfil = novoPerfil;

  await membro.save();

  return membro;
};

const removerMembro = async (
  organizacaoId,
  usuarioId,
  membroId
) => {
  await validarAdminOuModerador(
    organizacaoId,
    usuarioId
  );

  const membro = await MembroOrganizacao.findOne({
    _id: membroId,
    organizacao: organizacaoId,
  });

  if (!membro) {
    const erro = new Error(
      'Membro não encontrado nesta organização.'
    );

    erro.status = 404;
    throw erro;
  }

  await membro.deleteOne();

  return membro;
};

const listarOrganizacoesPorUsuario = async (
  usuarioId
) => {
  const membros = await MembroOrganizacao.find({
    usuario: usuarioId,
  })
    .populate('organizacao')
    .exec();

  return membros
    .filter((membro) => membro.organizacao)
    .map((membro) => membro.organizacao);
};

const excluirOrganizacao = async (
  organizacaoId,
  usuarioId
) => {
  await validarAdmin(
    organizacaoId,
    usuarioId
  );

  const organizacao =
    await Organizacao.findById(organizacaoId);

  if (!organizacao) {
    const erro = new Error(
      'Organização não encontrada.'
    );

    erro.status = 404;
    throw erro;
  }

  await MembroOrganizacao.deleteMany({
    organizacao: organizacaoId,
  });

  await organizacao.deleteOne();

  return organizacao;
};

const editarOrganizacao = async (
  organizacaoId,
  usuarioId,
  novoNome
) => {
  await validarAdmin(
    organizacaoId,
    usuarioId
  );

  const organizacao =
    await Organizacao.findById(organizacaoId);

  if (!organizacao) {
    const erro = new Error(
      'Organização não encontrada.'
    );

    erro.status = 404;
    throw erro;
  }

  organizacao.nome = novoNome.trim();

  await organizacao.save();

  return organizacao;
};

module.exports = {
  criarOrganizacao,
  buscarOrganizacaoPorId,
  adicionarMembro,
  listarMembros,
  editarMembro,
  removerMembro,
  listarOrganizacoesPorUsuario,
  excluirOrganizacao,
  editarOrganizacao,
  validarAdmin,
  validarAdminOuModerador,
  validarMembro,
};