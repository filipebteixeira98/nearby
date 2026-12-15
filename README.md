# Nearby

Aplicativo em React Native e Expo para descobrir ofertas por bairro, salvar estabelecimentos e guardar cupons no celular.

![Explorar ofertas, conferir um código resgatado e consultar a carteira](docs/preview.png)

O catálogo inclui seis estabelecimentos fictícios de Salvador. Os códigos servem para demonstração e não oferecem descontos reais. A escolha do bairro é manual.

## Executar

Abra a pasta do projeto no VS Code. Use uma versão do Node.js compatível com o React Native 0.88.2, como a 26.13.1 usada nos testes. No terminal integrado, instale as dependências e inicie o Expo.

```sh
npm ci
npm start
```

Conecte o celular e o computador à mesma rede Wi-Fi. Use o [Expo Go para SDK 58](https://expo.dev/go). No Android, leia o QR Code pelo Expo Go. No iPhone, entre na mesma conta Expo no aplicativo e no computador com `npx expo login` antes de iniciar o servidor e leia o código pela câmera.

Para abrir no navegador, pressione **w** no terminal do Expo. Use **Ctrl+C** para encerrar o servidor.

## Testar um cupom

1. Em **Explorar**, busque `cafe` para encontrar o Café Brisa. Toque no coração e abra **Salvos**.
2. Selecione a oferta, leia as condições e toque em **Resgatar cupom**. O código fica disponível para cópia.
3. Reabra o aplicativo e consulte **Meus cupons**. Os ativos aparecem primeiro.
4. Toque em **Marcar como usado**. Cancele para manter o cupom ativo ou confirme para encerrá-lo.

A carteira e os favoritos ficam no armazenamento local do aplicativo ou navegador. A validade considera o fim do dia no fuso do dispositivo. O bloqueio de uso repetido vale para essa instalação enquanto os dados forem preservados. Para aceitar descontos reais, seria preciso integrar a emissão e a validação com os estabelecimentos.

## Código e testes

- [Catálogo](src/offers.js) com imagens locais, descontos, condições, datas e códigos.
- [Regras dos cupons](src/coupons.js) e [persistência da carteira](src/useWallet.js).
- [Testes automatizados](test/coupons.test.js) de busca, favoritos, integridade dos dados, validade e resgate. Execute com `npm test`.

[Créditos das fotografias](CREDITS.md)
