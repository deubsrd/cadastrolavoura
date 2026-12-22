// Bancos de conteúdo do Calendário 2027 da Lavoura (aba Marketing do franqueado).
// Cada linha: tema | reels A | reels B | carrossel A | carrossel B | tarja | impacto A | impacto B | subtítulo
// Campos da unidade entre chaves: {unidade} {bairro} {cidade} {endereco} {whatsapp} {instagram} {preco} {preco_terca}
export const BANKS = {
  // Segunda: rotina e praticidade (topo de funil)
  seg: `Pilha de roupa da semana | POV: é segunda e o cesto de roupa já transbordou | Como zerar a roupa da semana em 1 hora na {unidade} | 5 sinais de que a roupa acumulada está roubando seu tempo | Roupa da semana pronta em 1 hora: o passo a passo | ROUPA ACUMULADA? | CHEGA! | 1 HORA! | Lave e seque tudo de uma vez na {unidade}.
Tempo de volta | Quanto tempo por mês você passa lavando, estendendo e recolhendo roupa? | O que dá pra fazer em 1 hora enquanto a Lavoura lava por você | A conta do tempo: lavar em casa x lavar na Lavoura | 6 coisas pra fazer enquanto sua roupa lava e seca | SEU TEMPO | VALE! | DE VOLTA! | Enquanto a máquina trabalha, você vive.
Dia de chuva | Choveu e a roupa do varal molhou de novo? | Com secadora, o tempo lá fora não manda na sua roupa | O que a chuva faz com a roupa no varal (e como evitar) | Roupa seca em qualquer clima: como funciona a secadora | CHOVEU? | E AGORA? | SECA AQUI! | Roupa seca em menos de 1 hora, com sol ou com chuva.
Quem mora sozinho | Morar sozinho e não ter máquina: a saga | Sem máquina em casa? Você não precisa de uma | Guia de quem mora sozinho pra nunca ficar sem roupa limpa | Quanto custa manter uma máquina em casa x usar a Lavoura | SEM MÁQUINA? | RELAXA! | TEM LAVOURA! | Tudo que cabe no cestão por {preco}.
Família grande | A montanha de roupa de uma casa com criança | Uma ida à Lavoura resolve a roupa da família inteira | Casa cheia, roupa em dia: rotina de lavagem pra família | 4 máquinas ao mesmo tempo: a roupa da família em 1 hora | CASA CHEIA? | UFA! | TUDO JUNTO! | Use várias máquinas de uma vez e resolva em uma visita.
Rotina de quem trabalha fora | Chegar do trabalho e ainda ter roupa pra lavar | A lavanderia que abre na hora que você pode: 24h | Como encaixar a roupa na rotina de quem trabalha o dia todo | Lavanderia 24h: os horários mais tranquilos pra vir | SAIU TARDE? | SEM HORA! | 24 HORAS! | A {unidade} funciona 24h, todos os dias.
Roupa de cama | Quando foi a última vez que você lavou o edredom? | Edredom limpo e seco no mesmo dia, sem ocupar o varal | De quanto em quanto tempo lavar cada peça de cama | Edredom, lençol e travesseiro: como lavar cada um | EDREDOM | PESADO? | CABE AQUI! | Nossas máquinas dão conta das peças grandes.
Estudantes | República, kitnet e nenhuma máquina de lavar | Estuda enquanto a roupa lava: wi-fi liberado | Guia do estudante: roupa limpa gastando pouco | Lavoura pra estudante: wi-fi, café e mesa pra estudar | ESTUDANTE | SEM TEMPO? | APROVADO! | Wi-fi liberado e mesa pra estudar enquanto lava.
Pós-treino | A roupa de treino que fica dias na mochila | Roupa de academia limpa e cheirosa de verdade | Por que roupa de treino fica com cheiro (e como resolver) | Como lavar roupa de academia do jeito certo | ROUPA DE TREINO | CHEIRO? | ZERO! | Lavagem profissional com OMO e Comfort inclusos.
Domingo livre | Seu domingo inteiro foi embora lavando roupa? | Resolva a roupa na segunda e fique com o fim de semana livre | 5 jeitos de parar de perder o domingo com roupa | Planeje a semana: o melhor dia pra lavar cada coisa | SEU DOMINGO | SUMIU? | É SEU! | Roupa em dia durante a semana, descanso no fim dela.
Conta de água e luz | Você já viu quanto a máquina de casa gasta por mês? | Sem gastar água, luz e sabão de casa | O custo escondido de lavar roupa em casa | Lavar em casa x Lavoura: colocando no papel | CONTA ALTA? | PESOU! | ECONOMIZE! | Produtos inclusos e nada na sua conta de água e luz.
Máquina quebrou | Minha máquina quebrou. E agora? | Enquanto a sua não volta do conserto, a Lavoura resolve | Máquina quebrada: o plano B pra não ficar sem roupa | O que fazer com a roupa enquanto o técnico não vem | QUEBROU? | SOCORRO! | TEM PLANO B! | A {unidade} está aberta agora, 24h.
Uniforme de trabalho | Segunda sem uniforme limpo: quem nunca? | Uniforme limpo e seco de um dia pro outro | Como fazer o uniforme durar mais | Uniforme da semana pronto em uma visita | UNIFORME | SUJO? | PRONTO! | Lave hoje, vista amanhã.
Viagem | Voltou de viagem com a mala cheia de roupa suja? | Da mala pro armário em 1 hora | O que fazer com a roupa da mala assim que chegar | Checklist pós-viagem: roupa resolvida no mesmo dia | VOLTOU DE VIAGEM? | MALA CHEIA! | RESOLVIDO! | Traga a mala inteira: o cestão dá conta.
Madrugada | 3 da manhã e precisando de roupa limpa pra amanhã | A lavanderia que nunca fecha | Quem usa lavanderia de madrugada (e por quê) | Como é lavar roupa às 3 da manhã na Lavoura | MADRUGADA | ABERTO? | SEMPRE! | Autosserviço 24h, com câmeras e ambiente iluminado.
Roupas do bebê | Roupinha de bebê: a pilha que nunca acaba | Enxoval lavado com cuidado e seco no mesmo dia | Como lavar roupa de bebê com segurança | Enxoval em dia: organização pra mães e pais | ROUPA DE BEBÊ | PILHA? | CUIDADO! | Espaço kids pra distrair os pequenos enquanto lava.
Primeira vez | Nunca usou lavanderia de autosserviço? Olha como é simples | Sua primeira vez na Lavoura em 4 passos | Primeira vez na Lavoura: tudo que você precisa saber | Tirando o medo: como funciona o autosserviço | PRIMEIRA VEZ? | SEM MEDO! | É FÁCIL! | O totem guia você em cada passo.
Tapetes e panos | O tapete do banheiro que ninguém quer lavar na mão | Tapetes e panos limpos sem esfregar | Peças que dão trabalho em casa e são fáceis aqui | Tapete, pano de chão e toalha: como lavar cada um | TAPETE | NA MÃO? | NUNCA MAIS! | Deixe o trabalho pesado com as máquinas.
Home office | Trabalhar de casa e a roupa te olhando do cesto | Leve o notebook: a Lavoura tem mesa e Starlink | Home office na lavanderia? Dá sim | Como render no trabalho enquanto a roupa lava | HOME OFFICE | DISTRAÍDO? | PRODUTIVO! | Mesa de coworking e internet Starlink liberada.
Roupa branca | Sua roupa branca está ficando amarelada? | Branco de novo: o cuidado certo com roupa clara | Por que a roupa branca amarela (e como recuperar) | Separar por cor: o guia rápido | ROUPA BRANCA | AMARELOU? | BRANQUINHA! | Separe as cores e use uma máquina pra cada.
Fim de mês | Fim de mês e o orçamento apertado | Roupa limpa cabendo no bolso | Como economizar com a roupa no fim do mês | Terça da Promo: o dia mais barato pra lavar | FIM DE MÊS | APERTOU? | CABE! | Terça-feira o ciclo sai por {preco_terca}.
Cheiro de roupa limpa | Aquele cheiro de roupa limpa que não dura | O segredo do perfume que dura na roupa | Por que a roupa perde o cheiro no guarda-roupa | Como deixar a roupa cheirosa por mais tempo | CHEIRINHO | SUMIU? | QUE DURA! | Amaciante Comfort dosado automaticamente.
Roupa de festa | A roupa que você quer usar hoje está suja? | Lavou e secou em 1 hora: dá tempo de usar hoje | Roupa pronta pro rolê: o guia de última hora | Emergência de roupa: como resolver em 1 hora | ROLÊ HOJE? | ROUPA SUJA! | DÁ TEMPO! | Lava e seca em cerca de 1 hora.
Casal | Quem lava a roupa aí em casa? | A lavanderia que acaba com a briga da roupa | Divisão de tarefas: como tirar a roupa da lista | Programa de casal diferente: café e roupa limpa | QUEM LAVA? | BRIGA! | NINGUÉM! | Deixa que as máquinas resolvem.
Roupas grandes | O que não cabe na máquina de casa | Cabe tudo no maior cestão da cidade | 7 coisas que não cabem na máquina de casa e cabem aqui | Cestão de 60 litros: quanto cabe de verdade | NÃO CABE? | APERTADO! | CABE TUDO! | Cestão de 60 L: tudo que couber por {preco}.
Organização da semana | Sua semana começa bagunçada por causa da roupa? | Um dia fixo pra roupa muda a semana toda | Método do dia fixo: roupa sempre em dia | Monte sua rotina de lavagem em 3 passos | SEMANA | BAGUNÇADA? | EM DIA! | Escolha seu dia e venha sem hora marcada.`,

  // Terça: Terça da Promo (fundo de funil)
  ter: `Terça da Promo | Hoje o ciclo sai por {preco_terca}. Vem! | O dia mais barato da semana chegou | Terça da Promo: como aproveitar ao máximo | Quanto você economiza lavando na terça | TERÇA DA PROMO | {preco_terca}! | ECONOMIZE! | Só na terça o ciclo sai de {preco} por {preco_terca}.
Lavar e secar na promo | Lavou? {preco_terca}. Secou? {preco_terca}. | Lava e seca pagando menos, só hoje | Lavar + secar: quanto fica na terça | Roupa pronta pra guardar pelo preço da terça | LAVA E SECA | {preco_terca}! | SÓ HOJE! | Cada ciclo por {preco_terca}, produtos inclusos.
Produtos inclusos | Você paga {preco_terca} e não precisa trazer sabão | OMO e Comfort inclusos, até na promo | O que está incluso no ciclo de {preco_terca} | Terça da Promo: sem pegadinha | PRODUTOS | INCLUSOS! | SEM EXTRA! | Sabão e amaciante dosados automaticamente.
Cestão cheio na terça | Tudo que couber no cestão por {preco_terca} | Encha o cestão e pague o preço da terça | Como organizar o cestão pra render mais | O que cabe em um ciclo de {preco_terca} | ENCHA O CESTÃO | {preco_terca}! | CABE MUITO! | O maior cestão da cidade pelo menor preço da semana.
Lembrete de segunda pra terça | Juntou a roupa? Hoje é dia | A roupa que você separou ontem lava hoje por menos | Rotina esperta: junte no fim de semana, lave na terça | 3 passos pra aproveitar a Terça da Promo | HOJE É TERÇA | VEM! | É HOJE! | Promoção válida o dia todo, das 0h às 23h59.
Última chamada | Faltam poucas horas pra acabar a Terça da Promo | Ainda dá tempo: aberto 24h | Terça à noite: o horário mais tranquilo pra lavar | Promo até 23h59: como pagar no totem | ÚLTIMAS HORAS | CORRE! | DÁ TEMPO! | Até 23h59 o ciclo sai por {preco_terca}.
Comparativo de preço | De {preco} por {preco_terca}: faz a conta | No fim do mês, lavar na terça faz diferença | Quanto dá pra economizar por mês lavando só na terça | Tabela de preços da {unidade} | DE {preco} POR | {preco_terca}! | MENOS! | Economia em cada ciclo, toda terça.
Cashback na promo | Promo + cashback: desconto em cima de desconto | Hoje você paga menos e ainda ganha de volta | Terça da Promo + 5% de cashback: como funciona | Como juntar e usar seu cashback | PROMO + | CASHBACK! | 5% DE VOLTA! | Além do preço da terça, você acumula 5% de cashback.
Roupa de cama na terça | Dia de lavar o edredom pagando menos | Peças grandes pelo preço da terça | Aproveite a terça pra lavar o que é grande | Edredom na Terça da Promo: vale a pena? | EDREDOM POR | {preco_terca}! | APROVEITE! | As peças grandes também entram na promo.
Clientes na promo | Olha quem já passou aqui hoje | Terça é dia de casa cheia na Lavoura | Por que terça é o dia preferido dos clientes | Bastidores de uma Terça da Promo | TERÇA É DIA DE | LAVOURA! | CASA CHEIA! | Venha aproveitar na {unidade}.
Novo cliente na terça | Primeira vez? Comece pela terça | Conheça a Lavoura no dia mais barato | Primeira visita na terça: passo a passo | Tudo que você precisa saber antes de vir | PRIMEIRA VEZ? | VEM TERÇA! | {preco_terca}! | O totem explica tudo e o preço ajuda.
Terça de madrugada | Terça começa à meia-noite. A promo também | Insônia? Roupa limpa por {preco_terca} | Promo de madrugada: vale desde as 0h | Os horários mais vazios da terça | DESDE 0H | {preco_terca}! | JÁ VALE! | A promoção vale as 24 horas da terça.
Semana que vem tem mais | Perdeu hoje? Toda terça tem | Marque na agenda: toda terça é dia de promo | Como nunca mais perder a Terça da Promo | Lembrete semanal: roupa na terça | TODA TERÇA | TEM! | ANOTA AÍ! | Ative o lembrete e venha toda semana.`,

  // Quarta: dica de cuidado com a roupa (meio de funil)
  qua: `Etiquetas | Você sabe ler a etiqueta da sua roupa? | 5 símbolos da etiqueta que salvam sua roupa | Guia dos símbolos da etiqueta | O que cada símbolo de lavagem significa | ETIQUETA | ENTENDEU? | DECIFRADA! | Salve este post pra consultar depois.
Separar por cor | Lavou tudo junto e manchou? | A regra das 3 pilhas pra nunca manchar | Como separar a roupa por cor | Claras, escuras e coloridas: o guia | TUDO JUNTO? | MANCHOU! | SEPARE! | Use uma máquina pra cada pilha, ao mesmo tempo.
Manchas de gordura | Mancha de gordura não sai? Olha o erro | Tire mancha de gordura antes de lavar | Mancha de gordura: o que fazer e o que não fazer | Passo a passo pra salvar a roupa manchada | GORDURA | NÃO SAI? | SAI SIM! | Trate a mancha antes de colocar na máquina.
Jeans | Você está lavando seu jeans errado | Jeans que dura: do avesso e sem exagero | De quanto em quanto tempo lavar o jeans | Como lavar jeans sem desbotar | JEANS | DESBOTOU? | DO AVESSO! | Vire do avesso antes de lavar.
Toalhas | Sua toalha parou de secar? | Toalha fofinha de novo | Por que a toalha fica dura e áspera | Como lavar toalhas pra ficarem macias | TOALHA | DURA? | FOFINHA! | A secadora devolve a maciez das fibras.
Roupa íntima | O jeito certo de lavar roupa íntima | Saquinho protetor: o truque que preserva | Cuidados com roupa íntima na máquina | O que pode e o que não pode ir junto | DELICADAS | ESTRAGOU? | PROTEJA! | Use saquinho protetor nas peças delicadas.
Quantidade na máquina | Encher demais a máquina estraga a lavagem | A quantidade certa pra lavar bem | Quanto de roupa colocar na máquina | Por que não socar roupa na máquina | LOTOU DEMAIS? | NÃO LAVA! | NA MEDIDA! | O cestão de 60 L é a medida certa da máquina.
Secadora encolhe? | Secadora encolhe roupa? Depende | O que pode e o que não pode ir na secadora | Mitos e verdades sobre secadora | Guia da secadora: tecido por tecido | SECADORA | ENCOLHE? | SEM MEDO! | Confira a etiqueta e escolha a temperatura.
Bolinhas na roupa | Por que sua roupa está cheia de bolinha | Como evitar bolinhas na roupa | Bolinhas: de onde vêm e como evitar | 4 cuidados pra roupa não criar bolinha | BOLINHAS? | DE NOVO! | EVITE! | Lave do avesso e separe por tipo de tecido.
Cheiro de mofo | Roupa com cheiro de guardada? | Adeus cheiro de mofo | Por que a roupa pega cheiro de mofo | Como tirar e evitar o cheiro de mofo | CHEIRO DE MOFO? | ECA! | NUNCA MAIS! | Roupa bem seca não pega cheiro.
Travesseiro | Você lava seu travesseiro? | Travesseiro limpo, sono melhor | De quanto em quanto tempo lavar o travesseiro | Como lavar e secar travesseiro | TRAVESSEIRO | JÁ LAVOU? | LAVE! | Lave a cada 6 meses e seque muito bem.
Edredom | Como lavar edredom sem estragar | Edredom limpo sem ocupar o varal por dias | Edredom: lavar em casa ou na lavanderia? | Passo a passo do edredom na Lavoura | EDREDOM | E O VARAL? | SECO HOJE! | Lava e seca no mesmo dia.
Roupa escura | Sua roupa preta está ficando cinza? | Preto que dura mais | Como manter a roupa preta preta | 5 erros que desbotam roupa escura | ROUPA PRETA | DESBOTOU? | PRETINHA! | Do avesso e só com roupas escuras.
Tênis | Pode lavar tênis na máquina? | O jeito seguro de cuidar do tênis | Tênis na máquina: pode ou não pode | Como limpar tênis sem estragar | TÊNIS | NA MÁQUINA? | COM CUIDADO! | Veja o que o fabricante recomenda antes de lavar.
Roupa de academia | Dry-fit com cheiro mesmo depois de lavar? | Como lavar roupa de treino | Por que o dry-fit segura cheiro | Cuidados com tecido esportivo | DRY-FIT | CHEIRO FICA? | RESOLVE! | Não deixe a roupa suada abafada na mochila.
Zíper e botões | Feche o zíper antes de lavar | Pequenos cuidados que salvam a roupa | Checklist antes de colocar na máquina | 6 coisas pra conferir antes de lavar | ANTES DE LAVAR | ESQUECEU? | CONFIRA! | Bolsos vazios, zíper fechado e peças do avesso.
Bolsos | O que você já esqueceu no bolso? | Confira os bolsos: seu fone agradece | Coisas que mais aparecem esquecidas no bolso | O hábito de 10 segundos que evita prejuízo | BOLSOS | ESQUECEU? | OLHE ANTES! | Dez segundos que salvam fone, chave e dinheiro.
Lençol | De quanto em quanto tempo trocar o lençol? | Lençol limpo toda semana | Frequência ideal de lavagem da roupa de cama | Roupa de cama: o guia completo | LENÇOL | 1 MÊS? | TODA SEMANA! | Troque e lave o lençol uma vez por semana.
Roupa nova | Tem que lavar roupa nova antes de usar? | Por que lavar antes do primeiro uso | Roupa nova: lavar ou não lavar | Cuidados com a primeira lavagem | ROUPA NOVA | USAR DIRETO? | LAVE ANTES! | A primeira lavagem tira resíduos da fabricação.
Amaciante | Mais amaciante não deixa mais cheiroso | A dose certa faz diferença | Erros comuns com amaciante | Por que a dosagem automática é melhor | AMACIANTE | EXAGEROU? | DOSE CERTA! | Aqui a dosagem é automática em cada ciclo.
Desodorante | Mancha amarela na axila da camisa | Como evitar mancha de desodorante | Mancha de desodorante: causas e solução | Cuidados com camisa branca | MANCHA AMARELA? | DE NOVO! | EVITE! | Espere o desodorante secar antes de vestir.
Tempo de lavagem | Quanto tempo leva pra lavar e secar? | Roupa pronta em cerca de 1 hora | Quanto dura cada ciclo na Lavoura | Planeje sua visita: tempos de lavagem e secagem | QUANTO TEMPO? | DEMORA? | 1 HORA! | Lavagem e secagem em cerca de 1 hora.
Dobrar roupa | Você dobra a roupa ainda quente? | Dobrou na hora, não precisa passar | O truque de dobrar logo que sai da secadora | Como sair da Lavoura com a roupa pronta pra guardar | PASSAR ROUPA? | DE NOVO! | NEM PRECISA! | Dobre assim que sair da secadora.
Cortinas | Quando foi a última vez que lavou as cortinas? | Cortina limpa muda a casa | Como lavar cortina na máquina | Peças da casa que a gente esquece de lavar | CORTINA | ESQUECEU? | LAVE JÁ! | Confira a etiqueta e use ciclo adequado.
Moletom e frio | Como lavar moletom sem deformar | Moletom macio por mais tempo | Cuidados com roupa de frio | Guardou o casaco? Lave antes | MOLETOM | DEFORMOU? | CUIDE! | Do avesso e sem excesso de roupa na máquina.
Roupa de praia e piscina | Biquíni e sunga: o cloro estraga | Enxágue antes: o truque do biquíni | Como cuidar de roupa de banho | Depois da praia: o que fazer com a roupa | ROUPA DE BANHO | CLORO! | ENXÁGUE! | Tire o sal e o cloro o quanto antes.
Pelos de pet | Roupa cheia de pelo do pet? | Como tirar pelo de pet da roupa | Pelo de pet na roupa: o que funciona | Mantas e caminhas: como lavar | PELOS? | EM TUDO! | TCHAU! | A secadora ajuda a soltar os pelos do tecido.
Mancha de vinho e café | Derramou café na camisa? | Mancha recente: aja rápido | Manchas do dia a dia: guia rápido | O que fazer nos primeiros 5 minutos da mancha | DERRAMOU? | E AGORA! | AJA RÁPIDO! | Quanto antes tratar, mais fácil sai.
Pano de prato | Pano de prato vai junto com roupa? | Separe: pano de cozinha é à parte | O que não lavar junto com as roupas | Panos de cozinha: como lavar | PANO DE PRATO | JUNTO? | SEPARADO! | Use uma máquina só pra panos de cozinha e limpeza.
Mochila e boné | Dá pra lavar mochila e boné? | Como limpar o que a gente nunca lava | Mochila, boné e ecobag: pode na máquina? | Itens esquecidos que acumulam sujeira | MOCHILA | NUNCA LAVOU? | DÁ PRA LAVAR! | Confira a etiqueta e esvazie os bolsos.`,

  // Quinta: diferenciais da unidade (meio de funil)
  qui: `Maior cestão da cidade | Quanto cabe no maior cestão da cidade? Teste real | Enchemos o cestão até a boca: olha o que coube | Cestão de 60 L: o que cabe | Como aproveitar cada litro do cestão | MAIOR CESTÃO | 60 L! | DA CIDADE! | Tudo que couber por {preco}.
Café | A lavanderia que tem café premium | Um café enquanto a roupa lava | O cardápio da máquina de café | Como usar a máquina de café da {unidade} | CAFÉ | PREMIUM! | QUENTINHO! | Tome um café enquanto as máquinas trabalham.
Internet Starlink | Wi-fi de lavanderia que funciona de verdade | Internet Starlink liberada pra você | Trabalhe ou estude enquanto lava | Como conectar no wi-fi da {unidade} | INTERNET | STARLINK! | LIBERADA! | Conecte e use à vontade enquanto espera.
Coworking | Sua nova sala de reunião tem cheiro de roupa limpa | Mesa, tomada e internet: o coworking da Lavoura | Um dia de trabalho na {unidade} | O que tem no espaço de coworking | ESPAÇO | COWORKING! | PRA TRABALHAR! | Mesa e tomadas pra render enquanto lava.
Espaço kids | Lavar roupa com criança deixou de ser problema | O cantinho preferido dos pequenos | O que tem no espaço kids | Lavanderia pra família: traga as crianças | ESPAÇO | KIDS! | PRA ELES! | Brinquedos pra distrair os pequenos enquanto você lava.
24 horas | Essa lavanderia nunca fecha | Aberta agora. E às 3 da manhã também | Como funciona uma lavanderia 24h | Segurança e conforto a qualquer hora | ABERTO | 24H! | SEMPRE! | Todos os dias, inclusive domingos e feriados.
OMO e Comfort | Não precisa trazer sabão nem amaciante | Produtos profissionais em toda lavagem | O que vai na sua roupa: OMO e Comfort | Dosagem automática: como funciona | OMO + COMFORT | INCLUSOS! | SEM CUSTO! | Dosados automaticamente em cada ciclo.
Totem | Pagar e ligar a máquina leva 30 segundos | Crédito, débito ou Pix direto no totem | Como usar o totem passo a passo | Várias máquinas de uma vez pelo totem | NO TOTEM | 30 SEG! | FÁCIL! | Pague no crédito, débito ou Pix.
Aplicativo | Veja pelo celular se tem máquina livre | O app que mostra as máquinas em tempo real | Como usar o app da Lavoura | Baixe o app e venha na hora certa | BAIXE O | APP! | AGORA! | Veja as máquinas disponíveis antes de sair de casa.
Cashback | Aqui cada lavagem devolve um pouco | 5% de volta em toda lavagem | Como funciona o cashback da Lavoura | Juntou saldo? Veja como usar | CASHBACK | 5%! | DE VOLTA! | Acumule em cada ciclo e use nas próximas visitas.
Ambiente | Parece cafeteria, mas é lavanderia | Tour pela {unidade} | Conheça a {unidade} por dentro | Cada detalhe pensado pra você ficar bem | VEM CONHECER | A {unidade}! | POR DENTRO! | {endereco}.
Máquinas | As máquinas que cuidam da sua roupa | Lavadoras e secadoras profissionais | Por dentro das máquinas da Lavoura | Lavadora de casa x lavadora profissional | MÁQUINAS | PROFISSIONAIS! | DE VERDADE! | Lavadoras e secadoras de grande capacidade.
Poltronas e conforto | Esperar a roupa nunca foi tão confortável | Sente, relaxe e deixe a máquina trabalhar | O que fazer enquanto espera | Conforto em cada canto da {unidade} | ENQUANTO LAVA | RELAXE! | SENTE AQUI! | Poltronas, TV e ar-condicionado pra você.`,

  // Sexta: delivery (fundo de funil) — só aparece se a unidade tem delivery
  sex: `Como pedir delivery | Como pedir o Lavoura Delivery em 1 minuto | A gente busca, lava e devolve | Como pedir delivery: passo a passo | Lavoura Delivery: tudo que você precisa saber | COMO PEDIR | DELIVERY! | EM 1 MIN! | Chame no WhatsApp {whatsapp}.
Fim de semana livre | O fim de semana chegou. E a roupa? | Peça o delivery e fique com o fim de semana livre | Sexta é dia de pedir delivery | Como ter o fim de semana sem roupa pra lavar | FIM DE SEMANA | E A ROUPA? | LIVRE! | A gente busca na sua casa e devolve limpa.
Sem sair de casa | Chega de carregar saco de roupa suja | Roupa limpa sem sair de casa | Delivery x vir à unidade: quando usar cada um | Dois jeitos de usar a Lavoura | SEM SAIR | DE CASA! | A GENTE BUSCA! | Peça pelo WhatsApp {whatsapp}.
Lava, seca e dobra | Sua roupa volta limpa, seca e dobrada | Só guardar no armário | O que está incluso no delivery | Do cesto ao armário: o caminho da sua roupa | LIMPA, SECA E | DOBRADA! | PRONTA! | Buscamos, lavamos e devolvemos pronta pra guardar.
Mesmo dia | Buscamos de manhã, devolvemos à tarde | Roupa de volta no mesmo dia | Quanto tempo leva o delivery | Horários de coleta e entrega | DEVOLVE | HOJE! | NO MESMO DIA! | Consulte os horários no WhatsApp {whatsapp}.
Quem trabalha muito | Sem tempo nem pra ir à lavanderia? | Deixa que a gente vai até você | Delivery pra quem não tem tempo | Rotina corrida: roupa resolvida pelo celular | SEM TEMPO? | NEM PRA ISSO! | A GENTE VAI! | Peça em menos de 1 minuto pelo WhatsApp.
Mães e pais | Criança, casa, trabalho e ainda a roupa? | Uma tarefa a menos na sua lista | Delivery pra família: como funciona | Menos uma tarefa: roupa por delivery | UMA TAREFA | A MENOS! | RESOLVIDA! | A gente cuida da roupa, você cuida do resto.
Idosos e quem precisa de ajuda | Peça pro seu pai ou sua mãe | Um carinho que facilita a vida de quem você ama | Delivery pra quem tem dificuldade de carregar peso | Como pedir delivery pra outra pessoa | PEÇA PRA | QUEM AMA! | ELES! | Buscamos e entregamos na casa de quem você indicar.
Região de entrega | A gente chega no seu bairro? | Veja até onde o delivery vai | Bairros atendidos pelo delivery | Como consultar a taxa do seu endereço | SEU BAIRRO | ATENDE? | ATENDE! | Consulte seu endereço no WhatsApp {whatsapp}.
Roupa de cama por delivery | Edredom pesado? A gente busca | Peças grandes sem esforço | Delivery de edredom e roupa de cama | O que pode ir no delivery | EDREDOM | PESADO? | A GENTE BUSCA! | Peças grandes também vão no delivery.
Semana corrida | A semana foi puxada e a roupa acumulou | Sexta-feira, roupa zerada | Zere a roupa da semana sem sair do sofá | Checklist de sexta: roupa resolvida | SEMANA PUXADA? | ACUMULOU! | ZERADA! | Peça hoje e comece a semana com tudo limpo.
Empresas | Sua empresa tem uniforme, toalha ou enxoval? | Delivery pra empresas e pequenos negócios | Lavoura pra empresas: como funciona | Salão, barbearia, pousada e academia: a gente atende | SUA EMPRESA | TEM ROUPA? | A GENTE LAVA! | Fale com a gente no WhatsApp {whatsapp}.
Dia de chuva delivery | Chovendo e sem vontade de sair? | A gente busca, com sol ou com chuva | Delivery em dia de chuva | Roupa seca mesmo com o tempo fechado | CHOVENDO? | PREGUIÇA! | PEDE AÍ! | Delivery de segunda a sábado.`,

  // Sexta (alternativa para unidade sem delivery): fim de semana na unidade
  sexalt: `Sextou na Lavoura | Sextou e a roupa da semana ainda está no cesto? | Resolva hoje e curta o fim de semana | Sexta é dia de zerar a roupa | Como deixar a roupa pronta antes do fim de semana | SEXTOU | E A ROUPA? | ZERA HOJE! | A {unidade} está aberta 24h.
Sábado de manhã | O melhor horário pra lavar no fim de semana | Sábado cedo: máquinas livres e café quente | Horários mais tranquilos do fim de semana | Planeje sua visita de sábado | SÁBADO CEDO | TEM FILA? | TÁ LIVRE! | Venha cedo e resolva em 1 hora.
Roupa do rolê | A roupa do rolê de hoje está suja? | Lavou e secou: dá tempo de usar hoje | Emergência de sexta: roupa pronta em 1 hora | Guia rápido pra roupa de última hora | ROLÊ HOJE? | SUJA! | DÁ TEMPO! | Lava e seca em cerca de 1 hora.
Programa de família | Leve as crianças: tem espaço kids | Fim de semana em família, roupa resolvida | Lavanderia com criança: como é | O que tem pra família na {unidade} | EM FAMÍLIA | COM CRIANÇA? | VEM JUNTO! | Espaço kids, café e poltronas pra todo mundo.
Domingo aberto | Domingo e feriado a gente está aberto | Aberto agora, inclusive domingo | Horário de funcionamento: 24h todos os dias | Domingo sem fila: dicas de horário | DOMINGO | ABRE? | ABERTO! | 24 horas, todos os dias.
Fim de semana de chuva | Fim de semana chuvoso e roupa no varal? | Seca tudo em menos de 1 hora | Como salvar a roupa num fim de semana de chuva | Secadora: sua aliada no fim de semana | CHUVA NO FDS? | MOLHOU! | SECA AQUI! | Traga a roupa do varal e leve seca.`,

  // Sábado: humor, trends e bastidores (topo de funil)
  sab: `Expectativa x realidade | Expectativa x realidade de lavar roupa em casa | Lavar roupa na Lavoura: realidade melhor que a expectativa | Expectativa x realidade: edição varal | Tipos de pessoa no dia de lavar roupa | LAVAR EM CASA | SOFRÊNCIA! | NUNCA MAIS! | Marque quem vive isso.
Tipos de cliente | Tipos de cliente da lavanderia: qual é você? | O cliente que traz o notebook e fica a tarde toda | Qual tipo de cliente da Lavoura é você? | Marque o amigo que é cada um | QUAL É | VOCÊ? | MARQUE! | Comente qual tipo você é.
Meia desaparecida | Pra onde vão as meias que somem? | Teoria: a meia perdida está no fundo do cesto | O mistério da meia sem par | 5 lugares onde a meia perdida costuma estar | CADÊ A | MEIA? | ACHOU! | Antes de ir embora, confira a máquina.
Roupa esquecida | Ei, cliente: a roupa não vai sozinha pra casa | Lavou, secou, dobrou e esqueceu a roupa | Checklist antes de sair da lavanderia | O que mais esquecem na Lavoura | ESQUECEU | A ROUPA? | CONFERE! | Confira lavadora e secadora antes de sair.
Sons da lavanderia | ASMR: o som da roupa girando | 30 segundos de paz na Lavoura | Por que ver a máquina girar acalma | Um minuto de silêncio pra roupa limpa | SÓ OBSERVE | GIRANDO! | QUE PAZ! | Som ligado.
O chefe mandou | O chefe mandou gravar. A gente gravou | Bastidores: quando o dono pede um vídeo | Os bastidores do nosso Instagram | O que acontece antes do vídeo ir ao ar | BASTIDORES | GRAVANDO! | DEU CERTO! | Um pouco do nosso dia a dia.
Trend do momento | Trend da semana, versão lavanderia | Adaptamos o áudio do momento pra Lavoura | A trend da semana explicada pela Lavoura | Memes de lavanderia que representam | TREND | SERÁ? | FIZEMOS! | Use o áudio em alta da semana.
Antes e depois | Antes e depois: a montanha de roupa | Satisfatório: do cesto cheio à roupa dobrada | Antes e depois em 1 hora | A transformação da pilha de roupa | ANTES | DEPOIS! | 1 HORA! | Arraste pra ver.
Quanta roupa você pegou | Desafio: quantas peças cabem no cestão? | Chuta um número: quantas camisetas couberam | Quantas peças cabem em um ciclo | Acertou o chute? Veja o resultado | QUANTAS | CABEM? | CHUTA! | Comente seu palpite.
Desculpas pra não lavar | As melhores desculpas pra não lavar roupa | Acabaram as desculpas: é 24h | 7 desculpas que a Lavoura derruba | Sem desculpa: do preço ao horário | SEM | DESCULPA! | VEM! | Aberto 24h, com tudo incluso.
Dia de um franqueado | Um dia cuidando de uma lavanderia | O que ninguém vê: bastidores da {unidade} | A rotina de quem cuida da {unidade} | Como a gente prepara a unidade todo dia | BASTIDORES | DA {unidade}! | TODO DIA! | Cuidado em cada detalhe.
Pilha no quarto | A cadeira do quarto que virou guarda-roupa | Devolva a cadeira pra função original | A cadeira da roupa: um fenômeno nacional | Como acabar com a cadeira da roupa | A CADEIRA | DA ROUPA! | LIBERTE! | Marque o dono dessa cadeira.
POV cliente novo | POV: você entrou na Lavoura pela primeira vez | A reação de quem descobre o cestão de 60 L | Primeira visita: o que todo mundo fala | Coisas que surpreendem quem vem pela primeira vez | PRIMEIRA VEZ | E AÍ? | AMEI! | Conta pra gente como foi a sua.
Roupa cheirosa | A cara de quem cheira a roupa saindo da secadora | Não tem cheiro melhor que esse | Cheiros que todo mundo ama: roupa limpa | O ranking dos melhores cheiros do mundo | QUE | CHEIRO! | AAAH! | Quentinha e cheirosa, direto da secadora.
Clima de sábado | Sábado de sol e você no tanque? | Deixa a máquina lavar e vai viver | Coisas melhores pra fazer no sábado do que lavar roupa | Sábado bem aproveitado: roteiro | SÁBADO | NO TANQUE? | LIVRE! | A gente lava, você aproveita.
Mito ou verdade | Mito ou verdade: lavanderia é coisa de rico | Faz a conta: pode sair mais em conta do que você pensa | Mitos sobre lavanderia de autosserviço | Verdades que ninguém te contou sobre lavar fora | LAVANDERIA É | LUXO? | É ESPERTO! | Praticidade que cabe no bolso.
Limpeza da unidade | Como a gente deixa tudo limpo pra você | Satisfatório: a limpeza diária da {unidade} | Os cuidados de limpeza da Lavoura | O que a gente faz todo dia antes de você chegar | LIMPINHA | TODO DIA! | PRA VOCÊ! | Ambiente higienizado diariamente.
Câmera flagrou | O que as câmeras flagraram essa semana | Cenas reais da Lavoura (com carinho) | Momentos da semana na {unidade} | Clientes que fizeram nosso dia | FLAGRAMOS | OLHA SÓ! | QUE CENA! | Só com autorização de quem aparece.
Reposição de café | Quem abastece o café da Lavoura? | O ritual do café fresquinho | Bastidores da máquina de café | Qual bebida mais sai na {unidade}? | CAFÉ | ACABOU? | REPOSTO! | Qual é a sua bebida preferida?
Playlist da espera | O que você escuta enquanto a roupa lava? | A playlist oficial da espera | Monte a playlist da Lavoura com a gente | Músicas pra ouvir enquanto a máquina gira | PLAYLIST | DA ESPERA! | DÁ O PLAY! | Comente a música que não pode faltar.`,

  // Domingo: prova social, Lavoura Hope e comunidade (meio de funil)
  dom: `Depoimento de cliente | O que os clientes falam da {unidade} | Ela veio uma vez e virou cliente | Avaliações reais de quem lava com a gente | O que mais elogiam na {unidade} | QUEM USA | APROVA! | RECOMENDA! | Obrigado por cada avaliação.
Avalie no Google | Sua avaliação ajuda muito a {unidade} | 30 segundos que fazem diferença pra gente | Como avaliar a {unidade} no Google | Por que sua avaliação importa | NOS AVALIE | 5 ESTRELAS! | NO GOOGLE! | Link na bio.
Lavoura Hope | Lavoura Hope: onde cada peça ganha uma nova chance | Doe a roupa que você não usa mais | Como funciona o Lavoura Hope | O caminho da sua doação | LAVOURA | HOPE! | DOE AQUI! | Deixe sua doação no cestão da {unidade}.
Cliente do mês | Conheça quem mais lavou este mês | Um obrigado a quem está sempre aqui | Clientes que fazem parte da nossa história | Histórias de quem lava com a gente | OBRIGADO | CLIENTE! | DE CORAÇÃO! | Vocês fazem a {unidade} acontecer.
História da unidade | Como nasceu a {unidade} | As pessoas por trás da {unidade} | A história da {unidade} | Quem cuida da sua roupa por aqui | NOSSA | HISTÓRIA! | PRAZER! | Conheça quem está por trás da {unidade}.
Parceiros do bairro | Os vizinhos da {unidade} | Comércio local que a gente indica | Negócios do {bairro} que valem a visita | Nossos parceiros no {bairro} | NOSSO | BAIRRO! | {bairro}! | Valorize o comércio do {bairro}.
Perguntas frequentes | As dúvidas que mais chegam no nosso WhatsApp | Respondendo suas perguntas | Perguntas frequentes sobre a Lavoura | Tudo que perguntam antes da primeira visita | DÚVIDAS? | PERGUNTE! | RESPONDIDO! | Chame no WhatsApp {whatsapp}.
Indique um amigo | Marque quem precisa conhecer a Lavoura | Quem indica, amigo é | Como indicar a Lavoura pra um amigo | Motivos pra trazer alguém na próxima visita | INDIQUE | UM AMIGO! | MARQUE! | Marque nos comentários quem precisa conhecer.
Aniversariante do mês | Aniversariante tem presente na Lavoura | Seu mês, seu mimo | Benefício de aniversário: como funciona | Faz aniversário este mês? Leia isto | SEU MÊS | PRESENTE! | PARABÉNS! | Consulte o benefício de aniversário na {unidade}.
Semana que vem | O que vem aí na semana da {unidade} | Prepare a roupa: a semana promete | Agenda da semana na {unidade} | Promoções e novidades dos próximos dias | A SEMANA | VEM AÍ! | PROMETE! | Terça tem ciclo por {preco_terca}.
Nome Lavoura | Por que a lavanderia se chama Lavoura? | O lugar onde se cultivam bons sentimentos | A origem do nome Lavoura | Café, cuidado e acolhimento: o que nos inspira | POR QUE | LAVOURA? | CULTIVAR! | O lugar onde se cultivam bons sentimentos.
Atleta e projetos apoiados | Conheça quem a Lavoura apoia | Orgulho de fazer parte dessa história | Projetos e pessoas que a Lavoura apoia | Por que apoiamos o esporte local | A GENTE | APOIA! | TORCE! | Orgulho de quem representa a nossa região.
Gratidão da semana | Uma semana de casa cheia: obrigado | O que vocês fizeram por nós esta semana | Momentos da semana na {unidade} | Números e sorrisos da semana | OBRIGADO | PELA SEMANA! | VOLTEM! | Boa semana e até a próxima lavagem.`,

  // Segundo estático do dia (rodízio): tarja | impacto A | impacto B | subtítulo
  fixo: `TABELA DE | PREÇOS! | {preco}! | Terça {preco_terca}, demais dias {preco}. Produtos inclusos.
FUNCIONAMOS | 24H! | SEMPRE! | Todos os dias, inclusive domingos e feriados.
PRECISA FALAR | CONOSCO? | CHAME! | WhatsApp {whatsapp}.
OMO + COMFORT | INCLUSOS! | SEM EXTRA! | Dosados automaticamente em cada lavagem.
ONDE | ESTAMOS? | VEM! | {endereco}.
CASHBACK DE | 5%! | DE VOLTA! | Acumule em cada ciclo e use nas próximas visitas.
MAIOR CESTÃO | 60 L! | DA CIDADE! | Tudo que couber por {preco}.
BAIXE O | APP! | AGORA! | Veja as máquinas livres em tempo real.
CLIENTE NOVO? | BEM-VINDO! | VEM! | Consulte o cupom de primeira lavagem na {unidade}.
NOS AVALIE NO | GOOGLE! | 5 ESTRELAS! | Sua opinião ajuda a {unidade} a crescer.
COMO | FUNCIONA? | É FÁCIL! | Escolha a máquina, pague no totem e pronto.
PAGUE COM | PIX! | CARTÃO! | Crédito, débito ou Pix direto no totem.
INTERNET | STARLINK! | LIBERADA! | Trabalhe ou estude enquanto lava.
TEM | CAFÉ! | QUENTINHO! | Café premium pra acompanhar a espera.
ESPAÇO | KIDS! | PRA ELES! | Traga as crianças com você.
LAVOURA | HOPE! | DOE AQUI! | Deixe na {unidade} a roupa que não usa mais.
SIGA A | GENTE! | NO INSTA! | {instagram}: promoções e novidades primeiro por aqui.
LAVA E SECA EM | 1 HORA! | RAPIDINHO! | Roupa pronta pra guardar no mesmo dia.
TERÇA TEM | PROMO! | {preco_terca}! | Toda terça o ciclo sai por {preco_terca}.
SEJA UM | FRANQUEADO! | SÓCIO! | Conheça a franquia em lavanderialavoura.com.br.`,

  // Datas do calendário sazonal 2027: MM-DD | nome | escopo | + os 9 campos
  sazonal: `01-01 | Ano Novo | Brasil | Ano novo, roupa nova de limpa: a primeira lavagem de 2027 | Meta pra 2027: nunca mais perder o domingo lavando roupa | 5 hábitos de roupa pra adotar em 2027 | Resoluções de ano novo que a Lavoura ajuda a cumprir | FELIZ | 2027! | ANO NOVO! | Comece o ano com tudo limpo na {unidade}.
01-25 | Volta às aulas | Brasil | Uniforme escolar: a pilha voltou | Uniforme limpo e seco de um dia pro outro | Guia do uniforme escolar: como lavar e fazer durar | Rotina de volta às aulas: roupa sem estresse | VOLTA ÀS | AULAS! | UNIFORME! | Lave hoje, vista amanhã.
02-06 | Carnaval | Brasil | A fantasia do ano passado ainda dá? Lava que dá | Fantasia pronta pro bloco em 1 hora | Como lavar fantasia e abadá sem estragar | Checklist do folião: roupa pronta pros 4 dias | CARNAVAL | CHEGOU! | BORA! | Aberto 24h durante todo o carnaval.
02-09 | Terça de Carnaval | Brasil | Terça de carnaval também é Terça da Promo | Entre um bloco e outro, roupa limpa por {preco_terca} | Folia e economia: a terça que vale por duas | Aberto no carnaval: horários e promo | TERÇA DE CARNAVAL | {preco_terca}! | TEM PROMO! | Promoção mantida no feriado.
02-10 | Pós-Carnaval | Brasil | Glitter, suor e espuma: o estado da sua roupa | Operação pós-folia: tudo limpo em 1 hora | Como tirar glitter, espuma e mancha de bebida | Guia pós-carnaval pra salvar a roupa | PÓS-FOLIA | SOBREVIVEU? | LIMPA TUDO! | Traga a roupa dos 4 dias de uma vez.
03-08 | Dia da Mulher | Brasil | Homenagem às mulheres que fazem a Lavoura acontecer | Um dia pra reconhecer quem cuida de tudo | As mulheres por trás da {unidade} | Tempo de volta: o melhor presente | DIA DA | MULHER! | PARABÉNS! | Nossa homenagem a todas as mulheres.
03-15 | Dia do Consumidor | Brasil | Dia do Consumidor na Lavoura | Hoje quem ganha é você | Seus direitos e nossos compromissos com você | Semana do Consumidor: o que preparamos | DIA DO | CONSUMIDOR! | PRA VOCÊ! | Consulte a condição especial na {unidade}.
03-28 | Páscoa | Brasil | Páscoa em família, roupa em dia | Feliz Páscoa da família Lavoura | Mancha de chocolate: como tirar | Guia de Páscoa: toalha de mesa e roupa de festa | FELIZ | PÁSCOA! | EM FAMÍLIA! | Aberto 24h no feriado.
04-21 | Tiradentes | Brasil | Feriado e a gente aberto | Aproveite o feriado pra zerar a roupa | Feriado produtivo: roupa da casa toda em 1 hora | Horários do feriado: 24h | FERIADO | ABRE? | ABERTO! | 24 horas, inclusive no feriado.
05-01 | Dia do Trabalho | Brasil | Hoje quem trabalha é a máquina | Descanse: a Lavoura trabalha por você | Homenagem a quem trabalha a semana toda | Feriado de descanso de verdade | HOJE QUEM | TRABALHA? | A MÁQUINA! | Feliz Dia do Trabalho.
05-09 | Dia das Mães | Brasil | O presente que toda mãe quer: tempo | Mãe, hoje a roupa é com a gente | Presentes que dão tempo de volta pra sua mãe | Homenagem às mães da família Lavoura | FELIZ DIA DAS | MÃES! | COM AMOR! | Para quem cuida de tudo, nosso carinho.
05-25 | Dia da Toalha | Brasil | Hoje é o Dia da Toalha (sim, existe) | Sua toalha merece um dia de spa | Tudo sobre toalhas: lavar, secar e guardar | Toalha fofinha: o guia definitivo | DIA DA | TOALHA! | FOFINHA! | Traga as toalhas da casa.
06-05 | Dia do Meio Ambiente | Brasil | Lavar roupa gastando menos água | Máquinas eficientes usam a água na medida | Como lavar roupa com menos desperdício | Hábitos de lavagem que economizam água | MEIO AMBIENTE | E A ÁGUA? | NA MEDIDA! | Dosagem automática evita desperdício de produto.
06-12 | Dia dos Namorados | Brasil | Programa de casal: café e roupa limpa | O amor mora nos detalhes | Presentes criativos: um dia sem tarefas | Histórias de casais que lavam juntos | DIA DOS | NAMORADOS! | COM AMOR! | Um brinde ao tempo a dois.
06-24 | São João | Brasil | Roupa de quadrilha pronta pro arraial | Xadrez limpo e cheiroso pro São João | Como lavar roupa xadrez e chapéu de palha | Mancha de quentão e canjica: como tirar | ARRAIÁ DA | LAVOURA! | SÃO JOÃO! | Roupa da festa junina pronta em 1 hora.
06-25 | Copa do Mundo Feminina | Brasil | 90 minutos: dá tempo de lavar e secar | Camisa da seleção limpa pro próximo jogo | Como lavar camisa de time sem estragar o escudo | Jogo na TV da Lavoura: venha torcer | VAI | BRASIL! | TORCIDA! | Camisa limpa pra torcer pela seleção.
07-09 | Aniversário de Boa Vista | Boa Vista | Parabéns, Boa Vista! | Orgulho de crescer com a nossa cidade | Lugares de Boa Vista que a gente ama | A {unidade} e a história do {bairro} | PARABÉNS | BOA VISTA! | 9 DE JULHO! | Orgulho de fazer parte desta cidade.
07-20 | Dia do Amigo | Brasil | Marque o amigo que te salva na hora do aperto | Amigo de verdade indica a Lavoura | Tipos de amigo na lavanderia | Traga um amigo: programa diferente | DIA DO | AMIGO! | MARQUE! | Marque quem você traria pra um café na {unidade}.
07-25 | Final da Copa Feminina | Brasil | Dia de final: camisa pronta? | Hoje é decisão, e a camisa está limpa | Rituais de torcedor pra dia de final | Como cuidar da camisa da sorte | DIA DE | FINAL! | DECISÃO! | Venha lavar e torcer com a gente.
07-26 | Dia dos Avós | Brasil | Peça o cuidado da roupa pro vovô e pra vovó | Um carinho que facilita a vida deles | Homenagem aos avós | Como ajudar os avós com as tarefas de casa | DIA DOS | AVÓS! | COM CARINHO! | Nosso abraço a todos os avós.
08-08 | Dia dos Pais | Brasil | O presente do pai: uma tarefa a menos | Pai, hoje a roupa é com a gente | Homenagem aos pais da família Lavoura | Presentes que dão tempo de volta | FELIZ DIA DOS | PAIS! | PAIZÃO! | Nosso abraço a todos os pais.
08-11 | Dia do Estudante | Brasil | Estudante: wi-fi, café e roupa limpa | Estude enquanto a roupa lava | Guia do estudante na Lavoura | Vida de república: roupa sem drama | DIA DO | ESTUDANTE! | APROVADO! | Mesa, tomada e internet liberada.
09-07 | Independência | Brasil | Independência do tanque | Feriado e Terça da Promo no mesmo dia | Declare independência do varal | Aberto no feriado com promo | INDEPENDÊNCIA | DO TANQUE! | {preco_terca}! | Feriado com Terça da Promo: {preco_terca}.
09-15 | Dia do Cliente | Brasil | Hoje o dia é seu | Obrigado por escolher a {unidade} | O que nossos clientes nos ensinaram | Semana do Cliente: o que preparamos | DIA DO | CLIENTE! | OBRIGADO! | Consulte a surpresa do dia na {unidade}.
10-01 | Outubro Rosa | Brasil | Quem cuida de tudo, cuida de si também | Outubro Rosa: um lembrete de cuidado | Outubro Rosa: informação que salva | Cuide de você: coloque o autocuidado na lista | OUTUBRO | ROSA! | CUIDE-SE! | Um lembrete de cuidado da família Lavoura.
10-05 | Aniversário de Roraima | Roraima | Parabéns, Roraima! | Orgulho de crescer com o nosso estado | O que a gente ama em Roraima | Nossa história em Roraima | PARABÉNS | RORAIMA! | 5 DE OUTUBRO! | Orgulho de fazer parte deste estado.
10-12 | Dia das Crianças | Brasil | O espaço kids em dia de festa | Dia das Crianças e Terça da Promo juntos | Lavanderia com criança: diversão garantida | Como lavar roupa de criança que brincou muito | DIA DAS | CRIANÇAS! | BRINCAR! | Espaço kids e ciclo por {preco_terca} hoje.
10-15 | Dia do Professor | Brasil | Professor, a gente cuida da sua roupa | Homenagem a quem ensina | Para quem ensina: tempo de volta | Corrija provas enquanto a roupa lava | DIA DO | PROFESSOR! | OBRIGADO! | Nossa homenagem a quem ensina.
10-31 | Dia das Bruxas | Brasil | O monstro do cesto de roupa suja | A pilha assombrada some em 1 hora | Histórias de terror de quem lava em casa | Fantasia limpa pra festa | QUE | SUSTO! | BUUU! | Acabe com o monstro da roupa suja.
11-01 | Novembro Azul | Brasil | Cuidar de você também está na lista | Novembro Azul: um lembrete de cuidado | Novembro Azul: informação que salva | Homens também se cuidam | NOVEMBRO | AZUL! | CUIDE-SE! | Um lembrete de cuidado da família Lavoura.
11-22 | Abertura da Black Week | Brasil | A Black Week da Lavoura começou | Uma semana inteira de preço especial | Black Week: como aproveitar | O que lavar na Black Week | BLACK | WEEK! | COMEÇOU! | Consulte as condições da semana na {unidade}.
11-26 | Black Friday | Brasil | Black Friday de verdade na Lavoura | Último fim de semana de preço especial | Black Friday: o que vale a pena lavar | Lista da Black Friday: edredom, cortina e tapete | BLACK | FRIDAY! | É HOJE! | Consulte a oferta do dia na {unidade}.
12-01 | Natal Premiado e Lavoura Hope | Brasil | Começou o Natal Premiado da Lavoura | Doe roupas e brinquedos no Lavoura Hope | Natal Premiado: como participar | Lavoura Hope: como doar | NATAL | PREMIADO! | HOPE! | Participe e doe na {unidade}.
12-24 | Véspera de Natal | Brasil | Toalha de mesa e roupa da ceia prontas? | Ainda dá tempo: aberto 24h na véspera | Checklist da ceia: o que lavar antes | Roupa de Natal pronta em 1 hora | VÉSPERA | DÁ TEMPO? | DÁ SIM! | Aberto 24h hoje e amanhã.
12-25 | Natal | Brasil | Feliz Natal da família Lavoura | Gratidão por mais um ano com vocês | Nossa mensagem de Natal | Resultado do Lavoura Hope | FELIZ | NATAL! | GRATIDÃO! | Que não falte amor, mesa cheia e roupa limpa.
12-31 | Réveillon | Brasil | A roupa branca do réveillon está pronta? | Retrospectiva 2027 da {unidade} | Como deixar a roupa branca impecável pra virada | O ano da {unidade} em números | ADEUS | 2027! | 2028! | Obrigado por mais um ano com a gente.`,

  // Janelas sazonais (só etiqueta o período): início | fim | nome
  janelas: `01-18 | 02-07 | Volta às aulas
02-01 | 02-10 | Carnaval
03-08 | 03-15 | Semana do Consumidor
03-22 | 03-28 | Páscoa
04-01 | 09-30 | Temporada de chuvas em Roraima
05-03 | 05-09 | Dia das Mães
06-07 | 06-12 | Dia dos Namorados
06-13 | 06-30 | Festas juninas
06-24 | 07-25 | Copa do Mundo Feminina
07-01 | 07-31 | Férias escolares
08-02 | 08-08 | Dia dos Pais
09-13 | 09-18 | Semana do Cliente
10-01 | 10-31 | Outubro Rosa
10-06 | 10-12 | Dia das Crianças
11-01 | 11-30 | Novembro Azul
11-22 | 11-28 | Black Week
12-01 | 12-24 | Natal Premiado e Lavoura Hope`,

  // Variável do teste A/B por mês: nome | A | B | textual (1 = muda o texto)
  ab: `Gancho | Dor ou problema | Benefício ou solução | 1
Chamada para ação | Comente | Chame no WhatsApp | 0
Gancho | Dor ou problema | Benefício ou solução | 1
Fundo da arte | Verde | Branco | 0
Gancho | Dor ou problema | Benefício ou solução | 1
Foto | Com pessoas | Só o ambiente | 0
Gancho | Dor ou problema | Benefício ou solução | 1
Preço na arte | Com preço | Sem preço | 0
Gancho | Dor ou problema | Benefício ou solução | 1
Legenda | Curta (até 3 linhas) | Longa (história completa) | 0
Gancho | Dor ou problema | Benefício ou solução | 1
Destino | Vir à unidade | Falar no WhatsApp | 0`
};
