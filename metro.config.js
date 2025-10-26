// Learn more https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

// Obtém a configuração padrão do Metro para o seu projeto.
const config = getDefaultConfig(__dirname, {
  // Habilita o suporte para o campo "exports" no package.json.
  // Esta é a maneira moderna e recomendada de habilitar essa funcionalidade.
  isCSSEnabled: true,
});

// Habilita a resolução de submódulos (subpaths) via campo "exports".
config.resolver.unstable_enablePackageExports = true;

module.exports = config;