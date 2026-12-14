/* Trader Academy — parcours complet : débutant → pro */
(function () {
  const TA = window.TA;
  const C = (k, o) => () => TA.SC[k](o);
  const P = (k, from, o) => () => TA.SC.predict(k, from, o);

  TA.LEVELS = [
    { id: 0, name: 'Débutant', sub: 'Les bases du trading', emoji: '🌱', color: '#22c55e' },
    { id: 1, name: 'Intermédiaire', sub: 'Lire un graphique comme un pro', emoji: '📊', color: '#22d3ee' },
    { id: 2, name: 'Avancé', sub: 'Structure, liquidité et précision', emoji: '🎯', color: '#8b5cf6' },
    { id: 3, name: 'Pro', sub: 'Risque, stratégie et mental', emoji: '👑', color: '#fbbf24' },
  ];

  const TV = 'https://www.tradingview.com/chart/?symbol=BITSTAMP%3ABTCUSD';

  TA.LESSONS = [
    /* ================= NIVEAU 1 : DÉBUTANT ================= */
    {
      id: 'b1', lvl: 0, emoji: '🚀', title: "C'est quoi le trading ?", min: 4,
      cards: [
        { t: 'Le principe', pts: ['Trader = acheter et vendre un actif pour gagner sur la <b>variation du prix</b>.', 'Tu gagnes si le prix va dans ton sens.', 'Tu perds s\'il va dans l\'autre sens.'], tip: 'Un actif = ce que tu trades : Bitcoin, euro/dollar, or, actions…' },
        { t: 'Long ou Short ?', pts: ['<b>Long</b> (achat) 🟢 : tu paries que le prix <b>monte</b>.', '<b>Short</b> (vente) 🔴 : tu paries que le prix <b>baisse</b>.', 'Tu peux donc gagner dans les deux sens.'], chart: 'uptrend' },
        { t: 'Les grands marchés', pts: ['<b>Crypto</b> : BTC, ETH… ouvert 24h/24, 7j/7.', '<b>Forex</b> : les devises (EUR/USD…), 24h/24 en semaine.', '<b>Indices</b> : CAC 40, S&P 500, Nasdaq.', '<b>Matières premières</b> : or, pétrole.'] },
        { t: 'Trading ≠ Investissement', pts: ['<b>Investir</b> = garder des années.', '<b>Trader</b> = garder quelques minutes à quelques jours.', 'Scalping (minutes) → Day trading (journée) → Swing (jours).'], tip: '89 % des traders particuliers perdent. On apprend en démo d\'abord ✅' },
      ],
      ex: [
        { k: 'choice', q: 'Tu penses que le BTC va monter. Tu prends…', opts: ['Un Long', 'Un Short'], a: 0, why: 'Long = achat = tu gagnes si ça monte.' },
        { k: 'predict', q: 'Le prix fait des plus hauts de plus en plus hauts. Il va plutôt…', chart: P('uptrend', 30), a: 'up', why: 'En tendance haussière, le plus probable est que ça continue de monter.' },
        { k: 'tf', q: 'Avec un Short, tu gagnes si le prix baisse.', a: true, why: 'Short = vente = tu gagnes à la baisse.' },
      ],
      quiz: [
        { q: 'Le marché crypto est ouvert…', opts: ['24h/24, 7j/7', 'Du lundi au vendredi', 'De 9h à 17h30'], a: 0 },
        { q: 'Garder une position quelques jours, c\'est du…', opts: ['Scalping', 'Swing trading', 'Investissement long terme'], a: 1 },
        { q: 'Short veut dire…', opts: ['Acheter', 'Vendre / parier sur la baisse', 'Attendre'], a: 1 },
      ],
      mission: ['Ouvre TradingView et cherche <b>BTCUSD</b>.', 'Regarde si le prix est plus haut ou plus bas qu\'il y a 1 semaine.', 'Dis-toi : « Ici, j\'aurais pris Long ou Short ? »'],
      words: ['Trading', 'Actif', 'Long', 'Short', 'Scalping', 'Day trading', 'Swing trading'],
    },
    {
      id: 'b2', lvl: 0, emoji: '🕯️', title: 'Lire une bougie', min: 5,
      cards: [
        { t: 'Une bougie = 4 prix', pts: ['<b>Ouverture</b> : le prix au début.', '<b>Clôture</b> : le prix à la fin.', '<b>Plus haut</b> et <b>plus bas</b> : les extrêmes.', 'On dit aussi OHLC (Open, High, Low, Close).'], chart: 'anatomy' },
        { t: 'Verte ou rouge ?', pts: ['🟢 <b>Verte</b> : clôture <b>au-dessus</b> de l\'ouverture → ça a monté.', '🔴 <b>Rouge</b> : clôture <b>en dessous</b> → ça a baissé.'] },
        { t: 'Corps et mèches', pts: ['<b>Corps</b> = entre ouverture et clôture.', '<b>Mèches</b> = les traits fins au-dessus et en dessous.', 'Longue mèche = le prix a été <b>rejeté</b> à ce niveau.'], tip: 'Gros corps = force. Petit corps = hésitation.' },
      ],
      ex: [
        { k: 'choice', q: 'Une bougie ouvre à 60 000 et clôture à 61 000. Elle est…', opts: ['Verte 🟢', 'Rouge 🔴'], a: 0, why: 'Clôture au-dessus de l\'ouverture = verte.' },
        { k: 'tapCandle', q: 'Touche la bougie avec la plus longue mèche du bas.', chart: C('hammer'), bare: true, target: (s) => s.ans.i, tol: 1, why: 'C\'est un marteau : les vendeurs ont poussé, les acheteurs ont tout repris.' },
        { k: 'choice', q: 'Une longue mèche en haut veut dire…', opts: ['Les acheteurs ont gagné', 'Le prix a été rejeté vers le bas', 'Rien de spécial'], a: 1, why: 'Le prix est monté puis a été repoussé : les vendeurs ont réagi.' },
      ],
      quiz: [
        { q: 'Le « corps » d\'une bougie va de…', opts: ['Plus haut à plus bas', 'Ouverture à clôture', 'Mèche à mèche'], a: 1 },
        { q: 'OHLC veut dire…', opts: ['Open High Low Close', 'Order High Long Close', 'Only Hold Long Contracts'], a: 0 },
        { q: 'Un petit corps montre surtout…', opts: ['De la force', 'De l\'hésitation', 'Une annonce'], a: 1 },
      ],
      mission: ['Sur TradingView, mets le graphique en <b>bougies</b> (icône en haut).', 'Passe ta souris sur 3 bougies et lis O, H, L, C en haut à gauche.', 'Trouve une bougie avec une très longue mèche.'],
      words: ['Bougie', 'OHLC', 'Corps', 'Mèche', 'Haussier', 'Baissier'],
    },
    {
      id: 'b3', lvl: 0, emoji: '⏱️', title: 'Les unités de temps', min: 4,
      cards: [
        { t: 'Une bougie = une durée', pts: ['<b>M1</b> = 1 minute, <b>M5</b> = 5 min, <b>M15</b> = 15 min.', '<b>H1</b> = 1 heure, <b>H4</b> = 4 heures.', '<b>D1</b> = 1 jour, <b>W1</b> = 1 semaine.'] },
        { t: 'Grand vs petit', pts: ['Grande UT (D1, H4) = la <b>vraie direction</b>.', 'Petite UT (M5, M15) = le <b>moment précis</b> pour entrer.', 'Petite UT = beaucoup de « bruit ».'], chart: 'mtfDaily' },
        { t: 'La règle d\'or', pts: ['Regarde d\'abord la grande UT.', 'Puis descends pour entrer.', 'Ne trade pas contre la tendance du dessus.'], tip: 'Pour tes trades de quelques minutes : H1 pour la direction, M5 pour entrer.' },
      ],
      ex: [
        { k: 'choice', q: 'Tu veux connaître la vraie direction du marché. Tu regardes…', opts: ['M1', 'H4 ou D1', 'Peu importe'], a: 1, why: 'Les grandes unités de temps montrent la tendance de fond.' },
        { k: 'choice', q: '1 bougie H4 = combien de bougies H1 ?', opts: ['2', '4', '60'], a: 1, why: '4 heures = 4 bougies d\'une heure.' },
        { k: 'tf', q: 'En M1, il y a plus de « faux signaux » qu\'en H4.', a: true, why: 'Plus l\'UT est petite, plus il y a de bruit.' },
      ],
      quiz: [
        { q: 'H1 veut dire…', opts: ['1 heure', '1 jour', 'Haute 1'], a: 0 },
        { q: 'Pour entrer précisément, on utilise…', opts: ['Une petite UT', 'Une grande UT', 'Le mensuel'], a: 0 },
        { q: 'D1 =', opts: ['1 jour', '10 minutes', '1 semaine'], a: 0 },
      ],
      mission: ['Sur TradingView, change l\'unité de temps (en haut) : D, puis 4h, puis 1h, puis 5m.', 'Note la direction sur chaque UT.', 'Est-ce que le D et le 5m sont d\'accord ?'],
      words: ['Unité de temps', 'Multi-timeframe', 'Bruit'],
    },
    {
      id: 'b4', lvl: 0, emoji: '🧾', title: 'Les ordres et le spread', min: 5,
      cards: [
        { t: 'Ordre au marché', pts: ['Tu entres <b>tout de suite</b> au prix actuel.', 'Rapide, mais pas de contrôle sur le prix exact.'] },
        { t: 'Ordre limite', pts: ['Tu choisis un prix <b>meilleur</b> que l\'actuel.', 'Buy limit = acheter <b>plus bas</b>.', 'Sell limit = vendre <b>plus haut</b>.'], chart: 'support', tip: 'On met souvent un Buy limit sur un support.' },
        { t: 'Ordre stop', pts: ['Tu entres si le prix <b>casse</b> un niveau.', 'Buy stop = acheter <b>au-dessus</b> du prix actuel.', 'Utile pour trader une cassure.'] },
        { t: 'Bid, Ask, Spread', pts: ['<b>Bid</b> = prix de vente. <b>Ask</b> = prix d\'achat.', '<b>Spread</b> = l\'écart entre les deux.', 'C\'est un coût : tu commences un peu en perte.'] },
      ],
      ex: [
        { k: 'choice', q: 'Le BTC est à 60 000. Tu veux acheter seulement s\'il redescend à 58 000. Quel ordre ?', opts: ['Buy limit', 'Buy stop', 'Ordre au marché'], a: 0, why: 'Acheter plus bas que le prix actuel = Buy limit.' },
        { k: 'choice', q: 'Tu veux acheter seulement si le prix casse 62 000. Quel ordre ?', opts: ['Buy limit', 'Buy stop', 'Sell limit'], a: 1, why: 'Acheter plus haut sur une cassure = Buy stop.' },
        { k: 'calc', q: 'Bid = 60 000, Ask = 60 030. Le spread est de combien de $ ?', a: 30, tol: 0, unit: '$', why: '60 030 - 60 000 = 30 $.' },
      ],
      quiz: [
        { q: 'L\'Ask, c\'est le prix pour…', opts: ['Acheter', 'Vendre'], a: 0 },
        { q: 'Un spread large, c\'est…', opts: ['Un avantage', 'Un coût plus élevé'], a: 1 },
        { q: 'Entrer immédiatement = ordre…', opts: ['Limite', 'Au marché', 'Stop'], a: 1 },
      ],
      mission: ['Sur ta démo (TradingView Paper Trading), ouvre le panneau d\'ordre.', 'Regarde les onglets : Marché, Limite, Stop.', 'Place un <b>Buy limit</b> 1 % sous le prix actuel (en démo).'],
      words: ['Ordre au marché', 'Ordre limite', 'Ordre stop', 'Bid', 'Ask', 'Spread', 'Slippage'],
    },
    {
      id: 'b5', lvl: 0, emoji: '🛡️', title: 'Stop loss et take profit', min: 5,
      cards: [
        { t: 'Stop loss (SL)', pts: ['Un ordre qui <b>coupe ta perte</b> automatiquement.', 'C\'est ton airbag 🛡️.', '<b>Jamais</b> de trade sans stop loss.'] },
        { t: 'Take profit (TP)', pts: ['Un ordre qui <b>encaisse ton gain</b> automatiquement.', 'Tu le places sur la prochaine résistance (en Long).'] },
        { t: 'Où les placer ?', pts: ['Long : SL <b>sous le support</b>, avec un peu de marge.', 'TP : avant la prochaine résistance.', 'Le gain visé doit être <b>plus grand</b> que le risque.'], chart: 'rrTrade' },
      ],
      ex: [
        { k: 'tapPrice', q: 'Tu achètes sur ce support. Touche l\'endroit où mettre ton stop loss.', chart: C('rrTrade'), bare: true, check: (p, s) => p < s.ans.p && p > s.ans.p - 2.6, why: 'Juste sous le support, avec un peu de marge. Pas trop loin, pas collé.' },
        { k: 'choice', q: 'Tu es en Short. Ton stop loss se met…', opts: ['Au-dessus de ton entrée', 'En dessous de ton entrée'], a: 0, why: 'En Short, tu perds si ça monte : donc le SL est au-dessus.' },
        { k: 'tf', q: 'Déplacer son stop loss plus loin quand le prix s\'approche, c\'est une bonne idée.', a: false, why: 'Non ! C\'est comme ça qu\'on perd gros. Le SL ne s\'éloigne jamais.' },
      ],
      quiz: [
        { q: 'Le stop loss sert à…', opts: ['Limiter la perte', 'Augmenter le gain', 'Payer moins de spread'], a: 0 },
        { q: 'En Long, le take profit se met…', opts: ['Au-dessus de l\'entrée', 'En dessous de l\'entrée'], a: 0 },
        { q: 'Trader sans stop loss…', opts: ['C\'est OK si on est sûr', 'Jamais'], a: 1 },
      ],
      mission: ['Sur TradingView, choisis l\'outil <b>Position longue</b> (barre de gauche).', 'Pose-le sur un support : l\'entrée, le SL rouge, le TP vert.', 'Regarde le ratio affiché.'],
      words: ['Stop loss', 'Take profit', 'Breakeven', 'Trailing stop'],
    },
    {
      id: 'b6', lvl: 0, emoji: '⚖️', title: 'Levier, marge, lot et pip', min: 6,
      cards: [
        { t: 'Le levier', pts: ['Le broker te « prête » pour trader plus gros.', 'Levier x10 : 100 € contrôlent 1 000 €.', 'Il multiplie les gains… <b>et les pertes</b> ⚠️.'] },
        { t: 'La marge', pts: ['L\'argent bloqué pour ouvrir le trade.', 'Si tes pertes sont trop grandes : <b>appel de marge</b>.', 'Puis ton trade est coupé de force (liquidation).'] },
        { t: 'Lot et pip', pts: ['<b>Lot</b> = la taille de ta position.', 'Forex : 1 lot = 100 000 unités, 0,01 = micro-lot.', '<b>Pip</b> = la plus petite variation habituelle (0,0001 sur EUR/USD).', 'Sur le BTC, on parle plutôt en $ ou en points.'] },
        { t: 'Le vrai secret', pts: ['Le levier ne change pas ton risque si tu calcules ta taille.', 'Ce qui compte : <b>combien tu perds si le SL est touché</b>.', 'On voit le calcul au niveau Pro 👑.'] },
      ],
      ex: [
        { k: 'calc', q: 'Levier x10 avec 200 € de marge. Quelle taille de position contrôles-tu ? (en €)', a: 2000, tol: 0, unit: '€', why: '200 × 10 = 2 000 €.' },
        { k: 'choice', q: 'Avec un levier x20, une baisse de 5 % du prix fait perdre sur ta marge…', opts: ['5 %', '20 %', '100 %'], a: 2, why: '5 % × 20 = 100 % : toute ta marge part. Attention au levier !' },
        { k: 'calc', q: 'EUR/USD passe de 1,0850 à 1,0870. Combien de pips ?', a: 20, tol: 0, unit: 'pips', why: '0,0020 = 20 pips.' },
      ],
      quiz: [
        { q: 'Le levier multiplie…', opts: ['Seulement les gains', 'Les gains et les pertes'], a: 1 },
        { q: '0,01 lot, c\'est un…', opts: ['Micro-lot', 'Lot standard', 'Mini-lot'], a: 0 },
        { q: 'Une liquidation, c\'est…', opts: ['Un bonus', 'La fermeture forcée de ton trade'], a: 1 },
      ],
      mission: ['Dans ta démo MT5 ou TradingView, ouvre une position de <b>0,01 lot</b>.', 'Regarde la marge utilisée.', 'Regarde combien tu gagnes/perds quand le prix bouge de 100 $.'],
      words: ['Levier', 'Marge', 'Appel de marge', 'Liquidation', 'Lot', 'Pip', 'Point', 'CFD'],
    },
    {
      id: 'b7', lvl: 0, emoji: '📈', title: 'La tendance', min: 5,
      cards: [
        { t: 'Tendance haussière', pts: ['Des <b>plus hauts de plus en plus hauts</b> (HH).', 'Des <b>plus bas de plus en plus hauts</b> (HL).', 'On cherche à <b>acheter</b>.'], chart: 'uptrend' },
        { t: 'Tendance baissière', pts: ['Des <b>plus bas de plus en plus bas</b> (LL).', 'Des <b>plus hauts de plus en plus bas</b> (LH).', 'On cherche à <b>vendre</b>.'], chart: 'downtrend' },
        { t: 'Range', pts: ['Le prix fait des allers-retours entre deux niveaux.', 'Pas de direction claire.', 'On achète en bas, on vend en haut… ou on attend.'], chart: 'range' },
      ],
      ex: [
        { k: 'choice', q: 'Quelle est la tendance ?', chart: C('downtrend'), bare: true, opts: ['Haussière', 'Baissière', 'Range'], a: 1, why: 'Plus bas de plus en plus bas + plus hauts de plus en plus bas = baissière.' },
        { k: 'choice', q: 'Et ici ?', chart: C('range'), bare: true, opts: ['Haussière', 'Baissière', 'Range'], a: 2, why: 'Le prix rebondit entre un plafond et un plancher : range.' },
        { k: 'predict', q: 'Tendance baissière bien propre. La suite ?', chart: P('downtrend', 34), a: 'down', why: 'Tant que la structure n\'est pas cassée, la tendance continue.' },
      ],
      quiz: [
        { q: 'HL veut dire…', opts: ['Higher Low : plus bas plus haut', 'High Level', 'Hold Long'], a: 0 },
        { q: 'En tendance haussière, on cherche à…', opts: ['Acheter', 'Vendre'], a: 0 },
        { q: '« The trend is your friend » veut dire…', opts: ['Suis la tendance', 'Va contre la tendance'], a: 0 },
      ],
      mission: ['Sur BTCUSD en H4, trouve les 3 derniers sommets et creux.', 'Écris HH/HL ou LH/LL avec l\'outil texte.', 'Conclus : haussier, baissier ou range ?'],
      words: ['Tendance', 'HH', 'HL', 'LH', 'LL', 'Range', 'Pullback'],
    },
    {
      id: 'b8', lvl: 0, emoji: '🧱', title: 'Supports et résistances', min: 6,
      cards: [
        { t: 'Le support', pts: ['Un <b>plancher</b> où le prix rebondit.', 'Les acheteurs y sont nombreux.', 'Plus il est touché, plus il est connu.'], chart: 'support' },
        { t: 'La résistance', pts: ['Un <b>plafond</b> où le prix bloque.', 'Les vendeurs y sont nombreux.'], chart: 'resistance' },
        { t: 'Le changement de rôle', pts: ['Une résistance cassée <b>devient support</b>.', 'Un support cassé devient résistance.', 'Le « retest » est souvent une bonne entrée.'], chart: 'flip' },
        { t: 'Astuces', pts: ['Ce sont plutôt des <b>zones</b> que des lignes parfaites.', 'Les chiffres ronds comptent (60 000, 100 000).', 'Trace-les d\'abord sur le H4/D1.'] },
      ],
      ex: [
        { k: 'tapPrice', q: 'Touche le support sur le graphique.', chart: C('support', { seed: 24 }), bare: true, target: (s) => s.ans.p, tol: 1.3, why: 'Le prix a rebondi 3 fois sur ce plancher.' },
        { k: 'tapPrice', q: 'Touche la résistance.', chart: C('resistance', { seed: 25 }), bare: true, target: (s) => s.ans.p, tol: 1.3, why: 'Le prix a buté 3 fois sur ce plafond.' },
        { k: 'predict', q: 'La résistance a été cassée et le prix revient dessus. La suite ?', chart: P('flip', 31), a: 'up', why: 'L\'ancienne résistance devient support : rebond.' },
      ],
      quiz: [
        { q: 'Un support cassé devient souvent…', opts: ['Une résistance', 'Rien du tout'], a: 0 },
        { q: 'Les supports sont plutôt…', opts: ['Des lignes au centime près', 'Des zones'], a: 1 },
        { q: 'Un niveau touché souvent est…', opts: ['Plus important', 'Moins important'], a: 0 },
      ],
      mission: ['Sur BTCUSD en H4, trace 2 supports et 2 résistances (outil <b>Ligne horizontale</b>).', 'Passe en H1 : regarde comment le prix réagit dessus.', 'Envoie-moi une capture, je te corrige 📸.'],
      words: ['Support', 'Résistance', 'Zone', 'Retest', 'Chiffre rond'],
    },

    /* ================= NIVEAU 2 : INTERMÉDIAIRE ================= */
    {
      id: 'i1', lvl: 1, emoji: '📐', title: 'Lignes de tendance et canaux', min: 5,
      cards: [
        { t: 'La ligne de tendance', pts: ['On relie au moins <b>2 creux</b> (haussier) ou 2 sommets (baissier).', 'Le 3e contact la <b>confirme</b>.', 'Elle sert de support en pente.'], chart: 'trendline' },
        { t: 'Le canal', pts: ['Une 2e ligne <b>parallèle</b> sur les sommets.', 'Bas du canal = zone d\'achat.', 'Haut du canal = zone de prise de profit.'], chart: 'channel' },
        { t: 'Cassure', pts: ['Si la ligne casse avec une grosse bougie : <b>attention</b>.', 'La tendance peut s\'arrêter ou ralentir.'] },
      ],
      ex: [
        { k: 'tapPrice', q: 'Touche le 3e creux qui touche la ligne de tendance (le dernier, à droite).', chart: C('trendline', { seed: 34 }), bare: true, target: () => 101, tol: 1.6, why: 'Les creux s\'alignent : c\'est la ligne de tendance.' },
        { k: 'choice', q: 'Dans un canal haussier, la meilleure zone pour acheter ?', chart: C('channel'), opts: ['Le haut du canal', 'Le bas du canal'], a: 1, why: 'On achète en bas du canal, on encaisse en haut.' },
      ],
      quiz: [
        { q: 'Combien de points minimum pour tracer une ligne ?', opts: ['1', '2', '5'], a: 1 },
        { q: 'Un 3e contact sur la ligne…', opts: ['La confirme', 'L\'annule'], a: 0 },
      ],
      mission: ['Sur TradingView, outil <b>Ligne de tendance</b>.', 'Relie 2 creux sur le H1 de BTC.', 'Utilise l\'outil <b>Canal parallèle</b> pour ajouter le haut.'],
      words: ['Ligne de tendance', 'Canal', 'Cassure'],
    },
    {
      id: 'i2', lvl: 1, emoji: '🔨', title: 'Les chandeliers clés', min: 6,
      cards: [
        { t: 'Le marteau 🔨', pts: ['Petit corps en haut, <b>longue mèche en bas</b>.', 'Après une baisse : les acheteurs reprennent la main.', 'Signal de <b>retournement haussier</b>.'], chart: 'hammer' },
        { t: "L'étoile filante ⭐", pts: ['Petit corps en bas, <b>longue mèche en haut</b>.', 'Après une hausse : les vendeurs repoussent.', 'Signal de <b>retournement baissier</b>.'], chart: 'shootingStar' },
        { t: "L'englobante", pts: ['Une bougie qui <b>avale</b> entièrement la précédente.', 'Verte qui avale une rouge = haussière.', 'Rouge qui avale une verte = baissière.'], chart: 'bullEngulf' },
        { t: 'Le doji', pts: ['Ouverture ≈ clôture : <b>corps presque nul</b>.', 'Le marché <b>hésite</b>.', 'Attends la bougie suivante pour confirmer.'], chart: 'doji' },
      ],
      ex: [
        { k: 'tapCandle', q: 'Touche l\'étoile filante.', chart: C('shootingStar', { seed: 44 }), bare: true, target: (s) => s.ans.i, tol: 1, why: 'Longue mèche en haut après une hausse.' },
        { k: 'tapCandle', q: 'Touche la bougie englobante baissière.', chart: C('bearEngulf', { seed: 48 }), bare: true, target: (s) => s.ans.i, tol: 1, why: 'La grosse rouge avale la petite verte.' },
        { k: 'predict', q: 'Un marteau vient d\'apparaître après la baisse. La suite ?', chart: P('hammer', 17), a: 'up', why: 'Le marteau montre le retour des acheteurs.' },
      ],
      quiz: [
        { q: 'Un doji montre…', opts: ['De l\'hésitation', 'Une forte hausse'], a: 0 },
        { q: 'Une étoile filante apparaît plutôt…', opts: ['En haut d\'une hausse', 'En bas d\'une baisse'], a: 0 },
        { q: 'Un signal de bougie est plus fiable…', opts: ['Sur un support/résistance', 'N\'importe où'], a: 0 },
      ],
      mission: ['Sur BTCUSD en H1, trouve 1 marteau et 1 englobante.', 'Regarde s\'ils étaient sur un support ou une résistance.', 'Qu\'est-ce que le prix a fait après ?'],
      words: ['Marteau', 'Étoile filante', 'Englobante', 'Doji', 'Pin bar'],
    },
    {
      id: 'i3', lvl: 1, emoji: '〰️', title: 'Les moyennes mobiles', min: 5,
      cards: [
        { t: 'Le principe', pts: ['La <b>moyenne des derniers prix</b> de clôture.', 'MM20 = moyenne des 20 dernières bougies.', 'Elle <b>lisse</b> le prix : on voit mieux la direction.'], chart: 'maTrend' },
        { t: 'SMA ou EMA ?', pts: ['<b>SMA</b> : moyenne simple.', '<b>EMA</b> : exponentielle, réagit plus vite.', 'Les plus utilisées : 20, 50, 200.'] },
        { t: 'Croisements', pts: ['MM courte passe <b>au-dessus</b> de la longue = <b>golden cross</b> ✨.', 'Passe en dessous = <b>death cross</b> 💀.', 'Prix au-dessus de la MM200 = marché plutôt haussier.'], chart: 'maCross' },
      ],
      ex: [
        { k: 'tapCandle', q: 'Touche l\'endroit où la MM20 (jaune) croise au-dessus de la MM50 (bleue).', chart: C('maCross'), bare: true, keepMa: true, target: (s) => s.ans.i, tol: 3, why: 'C\'est le golden cross : signal haussier.' },
        { k: 'choice', q: 'Le prix est sous la MM200 et elle descend. Le marché est plutôt…', opts: ['Haussier', 'Baissier'], a: 1, why: 'Sous une MM200 qui baisse = contexte baissier.' },
      ],
      quiz: [
        { q: 'L\'EMA réagit…', opts: ['Plus vite que la SMA', 'Moins vite'], a: 0 },
        { q: 'Death cross =', opts: ['MM courte sous MM longue', 'MM courte au-dessus'], a: 0 },
      ],
      mission: ['TradingView → <b>Indicateurs</b> → « Moving Average Exponential ».', 'Ajoute-en 2 : longueur 20 et 50.', 'Trouve le dernier croisement sur le H4.'],
      words: ['Moyenne mobile', 'SMA', 'EMA', 'Golden cross', 'Death cross'],
    },
    {
      id: 'i4', lvl: 1, emoji: '🌡️', title: 'Le RSI', min: 6,
      cards: [
        { t: 'Le thermomètre du marché', pts: ['Le RSI va de <b>0 à 100</b>.', 'Il mesure la <b>force</b> des hausses et des baisses.', 'Réglage classique : 14.'] },
        { t: 'Surachat et survente', pts: ['<b>RSI > 70</b> = surachat : ça a beaucoup monté.', '<b>RSI < 30</b> = survente : ça a beaucoup baissé.', '⚠️ Ce n\'est pas un ordre de vendre/acheter seul !'], chart: 'rsiLow' },
        { t: 'La divergence', pts: ['Le prix fait un <b>creux plus bas</b>…', '…mais le RSI fait un <b>creux plus haut</b>.', 'La baisse <b>s\'essouffle</b> : retournement possible.'], chart: 'rsiDiv' },
      ],
      ex: [
        { k: 'choice', q: 'Le RSI est à 82. On dit que le marché est…', opts: ['En survente', 'En surachat', 'Neutre'], a: 1, why: 'Au-dessus de 70 = surachat.' },
        { k: 'tapCandle', q: 'Touche la bougie où le RSI est le plus bas (survente).', chart: C('rsiLow'), bare: true, target: (s) => s.ans.i, tol: 3, why: 'Le RSI passe sous 30 : le marché est en survente.' },
        { k: 'tf', q: 'RSI sous 30 = il faut acheter tout de suite.', a: false, why: 'Non : en forte tendance, le RSI peut rester bas longtemps. Attends une confirmation.' },
      ],
      quiz: [
        { q: 'Une divergence haussière : le prix fait…', opts: ['Un creux plus bas, RSI un creux plus haut', 'Les deux montent'], a: 0 },
        { q: 'Le RSI va de…', opts: ['0 à 100', '-1 à 1', '0 à 1000'], a: 0 },
      ],
      mission: ['TradingView → Indicateurs → « Relative Strength Index ».', 'Trouve la dernière fois où le RSI du BTC (H4) est passé sous 30.', 'Que s\'est-il passé après ?'],
      words: ['RSI', 'Surachat', 'Survente', 'Divergence', 'Momentum'],
    },
    {
      id: 'i5', lvl: 1, emoji: '📶', title: 'Le MACD', min: 5,
      cards: [
        { t: 'Ce qu\'il montre', pts: ['La différence entre 2 moyennes (EMA 12 et 26).', '<b>Ligne MACD</b> (bleue) + <b>ligne signal</b> (orange).', 'Un <b>histogramme</b> = l\'écart entre les deux.'], chart: 'macd' },
        { t: 'Les signaux', pts: ['MACD croise <b>au-dessus</b> du signal = haussier.', 'Croise <b>en dessous</b> = baissier.', 'Au-dessus de 0 = tendance plutôt haussière.'] },
        { t: 'Attention', pts: ['Le MACD est <b>en retard</b> (il suit le prix).', 'Utilise-le pour <b>confirmer</b>, pas pour deviner.'] },
      ],
      ex: [
        { k: 'tapCandle', q: 'Touche l\'endroit où la ligne bleue croise au-dessus de l\'orange.', chart: C('macd'), bare: true, target: (s) => s.ans.i, tol: 3, why: 'Croisement haussier du MACD.' },
        { k: 'choice', q: 'L\'histogramme passe du rouge au vert. Ça veut dire…', opts: ['La force acheteuse augmente', 'La force vendeuse augmente'], a: 0, why: 'Vert = MACD au-dessus de son signal.' },
      ],
      quiz: [
        { q: 'Le MACD est un indicateur…', opts: ['En avance', 'En retard'], a: 1 },
        { q: 'MACD sous 0 =', opts: ['Contexte plutôt baissier', 'Contexte plutôt haussier'], a: 0 },
      ],
      mission: ['Ajoute le <b>MACD</b> sur TradingView.', 'Sur BTC H4, compte combien de croisements il y a eu ce mois-ci.', 'Lesquels ont bien marché ?'],
      words: ['MACD', 'Ligne signal', 'Histogramme'],
    },
    {
      id: 'i6', lvl: 1, emoji: '🔊', title: 'Le volume', min: 4,
      cards: [
        { t: 'Le carburant', pts: ['Le volume = <b>combien</b> a été échangé.', 'Gros volume = beaucoup de monde = mouvement <b>sérieux</b>.'] },
        { t: 'Cassure + volume', pts: ['Une cassure avec <b>gros volume</b> = plus fiable ✅.', 'Une cassure avec petit volume = méfiance.'], chart: 'volBreak' },
        { t: 'Volume qui baisse', pts: ['La tendance monte mais le volume baisse ?', 'Le mouvement <b>s\'essouffle</b>.'] },
      ],
      ex: [
        { k: 'tapCandle', q: 'Touche la bougie de cassure avec le plus gros volume.', chart: C('volBreak'), bare: true, target: () => 32, tol: 1, why: 'La cassure arrive avec un pic de volume : signal fort.' },
        { k: 'tf', q: 'Une cassure avec un très petit volume est très fiable.', a: false, why: 'Sans volume, c\'est souvent une fausse cassure.' },
      ],
      quiz: [
        { q: 'Le volume mesure…', opts: ['La quantité échangée', 'La vitesse du prix'], a: 0 },
        { q: 'Tendance qui monte + volume qui baisse =', opts: ['Essoufflement', 'Accélération'], a: 0 },
      ],
      mission: ['Ajoute l\'indicateur <b>Volume</b>.', 'Sur BTC H1, trouve la plus grosse barre de volume de la semaine.', 'Quelle bougie de prix va avec ?'],
      words: ['Volume', 'Liquidité', 'Climax'],
    },
    {
      id: 'i7', lvl: 1, emoji: '💥', title: 'Cassure, retest et fausse cassure', min: 6,
      cards: [
        { t: 'La cassure (breakout)', pts: ['Le prix <b>clôture au-delà</b> d\'un niveau clé.', 'Une mèche seule ne compte pas : attends la <b>clôture</b>.'] },
        { t: 'Le retest', pts: ['Après la cassure, le prix revient souvent <b>tester</b> le niveau.', 'C\'est l\'entrée la plus sûre.', 'SL de l\'autre côté du niveau.'], chart: 'breakoutRetest' },
        { t: 'La fausse cassure (fakeout)', pts: ['Le prix dépasse… puis <b>revient</b> dans la zone.', 'Ça piège les acheteurs pressés.', 'Souvent suivi d\'un mouvement fort dans l\'autre sens.'], chart: 'fakeout' },
      ],
      ex: [
        { k: 'tapPrice', q: 'Le prix a cassé. Touche le niveau où attendre le retest.', chart: P('breakoutRetest', 26), bare: true, target: (s) => s.ans.p, tol: 1.3, why: 'L\'ancienne résistance : on attend que le prix revienne dessus.' },
        { k: 'tapCandle', q: 'Touche la fausse cassure.', chart: C('fakeout', { seed: 76 }), bare: true, target: (s) => s.ans.i, tol: 1, why: 'Grosse mèche au-dessus de la résistance, clôture en dessous.' },
        { k: 'predict', q: 'Fausse cassure au-dessus de la résistance. La suite ?', chart: P('fakeout', 27), a: 'down', why: 'Les acheteurs piégés vendent : le prix chute.' },
      ],
      quiz: [
        { q: 'Une cassure se valide avec…', opts: ['Une mèche', 'Une clôture'], a: 1 },
        { q: 'Le retest, c\'est…', opts: ['Le retour sur le niveau cassé', 'Un 2e compte démo'], a: 0 },
      ],
      mission: ['Trouve une cassure de résistance sur BTC H1.', 'Y a-t-il eu un retest ?', 'Place un trade démo sur le prochain retest que tu vois.'],
      words: ['Breakout', 'Retest', 'Fakeout', 'Clôture'],
    },
    {
      id: 'i8', lvl: 1, emoji: '⛰️', title: 'Double sommet et double creux', min: 5,
      cards: [
        { t: 'Double sommet (M)', pts: ['Le prix bute <b>2 fois</b> sur le même sommet.', 'La <b>ligne de cou</b> = le creux entre les deux.', 'Cassure de la ligne de cou = <b>signal de vente</b>.'], chart: 'doubleTop' },
        { t: 'Double creux (W)', pts: ['Le prix rebondit 2 fois au même endroit.', 'Cassure de la ligne de cou = <b>signal d\'achat</b>.'], chart: 'doubleBottom' },
        { t: 'Objectif', pts: ['Mesure la hauteur sommet → ligne de cou.', 'Reporte-la après la cassure = <b>objectif</b>.'] },
      ],
      ex: [
        { k: 'tapPrice', q: 'Double sommet : touche la ligne de cou.', chart: C('doubleTop', { seed: 82 }), bare: true, target: (s) => s.ans.p, tol: 1.4, why: 'Le creux entre les deux sommets.' },
        { k: 'predict', q: 'Double creux, la ligne de cou vient de casser. La suite ?', chart: P('doubleBottom', 32), a: 'up', why: 'W cassé à la hausse = signal d\'achat.' },
      ],
      quiz: [
        { q: 'Un double sommet ressemble à…', opts: ['Un M', 'Un W'], a: 0 },
        { q: 'On entre quand…', opts: ['La ligne de cou casse', 'Le 1er sommet se forme'], a: 0 },
      ],
      mission: ['Cherche un M ou un W sur BTC en H1 ou H4.', 'Trace la ligne de cou.', 'Calcule l\'objectif avec l\'outil <b>Plage de prix</b>.'],
      words: ['Double sommet', 'Double creux', 'Ligne de cou', 'Figure chartiste'],
    },
    {
      id: 'i9', lvl: 1, emoji: '🧑‍🦲', title: 'Tête-épaules, triangles, drapeaux', min: 7,
      cards: [
        { t: 'Tête-épaules (ETE)', pts: ['Épaule – <b>Tête</b> (plus haute) – Épaule.', 'Cassure de la ligne de cou = <b>baisse</b>.', 'L\'inverse (ETE inversée) = hausse.'], chart: 'headShoulders' },
        { t: 'Triangle ascendant', pts: ['Résistance <b>plate</b> + creux <b>montants</b>.', 'Les acheteurs poussent de plus en plus.', 'Souvent cassé <b>vers le haut</b>.'], chart: 'triangle' },
        { t: 'Drapeau', pts: ['Une grosse hausse (le <b>mât</b>)…', '…puis une petite pause qui descend (le <b>drapeau</b>).', 'Cassure = la hausse <b>continue</b>.'], chart: 'bullFlag' },
      ],
      ex: [
        { k: 'tapPrice', q: 'Touche la ligne de cou de l\'ETE.', chart: C('headShoulders', { seed: 86 }), bare: true, target: (s) => s.ans.p, tol: 1.5, why: 'Elle relie les 2 creux autour de la tête.' },
        { k: 'predict', q: 'Triangle ascendant qui se resserre. La cassure part…', chart: P('triangle', 33), a: 'up', why: 'Les creux montants montrent la pression acheteuse.' },
        { k: 'choice', q: 'Un drapeau haussier est une figure de…', opts: ['Continuation', 'Retournement'], a: 0, why: 'La tendance reprend après la pause.' },
      ],
      quiz: [
        { q: 'Dans un ETE, la partie la plus haute est…', opts: ['La tête', 'L\'épaule droite'], a: 0 },
        { q: 'Triangle ascendant = résistance…', opts: ['Plate', 'Montante'], a: 0 },
      ],
      mission: ['TradingView a un outil <b>Tête et épaules</b> (Motifs). Essaie-le.', 'Cherche un triangle sur BTC H1.', 'Note s\'il a cassé en haut ou en bas.'],
      words: ['Tête-épaules', 'Triangle', 'Drapeau', 'Continuation', 'Retournement'],
    },

    /* ================= NIVEAU 3 : AVANCÉ ================= */
    {
      id: 'a1', lvl: 2, emoji: '🌀', title: 'Fibonacci', min: 6,
      cards: [
        { t: 'Le retracement', pts: ['Après une impulsion, le prix <b>recule</b> avant de repartir.', 'Fibonacci mesure <b>jusqu\'où</b> il peut reculer.', 'Niveaux : 23,6 · 38,2 · <b>50</b> · <b>61,8</b> · 78,6 %.'], chart: 'fib' },
        { t: 'La zone d\'or ✨', pts: ['Entre <b>50 % et 61,8 %</b>.', 'Zone préférée des pros pour entrer.', 'Encore mieux si elle tombe sur un support.'] },
        { t: 'Comment le tracer', pts: ['Haussier : du <b>creux</b> vers le <b>sommet</b>.', 'Baissier : du sommet vers le creux.', 'Toujours sur une impulsion <b>nette</b>.'] },
      ],
      ex: [
        { k: 'tapPrice', q: 'Touche le niveau 61,8 % (le prix a monté de 54 000 à 72 000).', chart: C('fib', { seed: 92 }), bare: true, target: (s) => s.ans.p, tol: 1.6, why: '72 000 − 61,8 % × 18 000 ≈ 60 876 : la zone d\'or.' },
        { k: 'calc', q: 'Impulsion de 50 000 à 60 000. Où est le 50 % ? (en $)', a: 55000, tol: 0, unit: '$', why: 'Le milieu : 55 000 $.' },
        { k: 'predict', q: 'Le prix touche le 61,8 % avec un marteau. La suite ?', chart: P('fib', 29), a: 'up', why: 'Rebond classique sur la zone d\'or.' },
      ],
      quiz: [
        { q: 'La zone d\'or Fibonacci est…', opts: ['50 – 61,8 %', '0 – 23,6 %', '100 %'], a: 0 },
        { q: 'En haussier, on trace Fibonacci…', opts: ['Du creux au sommet', 'Du sommet au creux'], a: 0 },
      ],
      mission: ['TradingView → outil <b>Retracement de Fibonacci</b>.', 'Trace-le sur la dernière grosse hausse de BTC (H1).', 'Le prix a-t-il réagi sur 50 % ou 61,8 % ?'],
      words: ['Fibonacci', 'Retracement', 'Extension', 'Zone d\'or', 'Impulsion'],
    },
    {
      id: 'a2', lvl: 2, emoji: '🏗️', title: 'Structure : BOS et CHoCH', min: 7,
      cards: [
        { t: 'BOS = Break of Structure', pts: ['Le prix <b>casse le dernier sommet</b> (en hausse).', 'Ça <b>confirme</b> que la tendance continue.', 'Chaque nouveau HH = un BOS.'], chart: 'bos' },
        { t: 'CHoCH = Change of Character', pts: ['En hausse, le prix casse le <b>dernier creux (HL)</b>.', 'C\'est le <b>premier signe</b> de changement de tendance.', 'On arrête d\'acheter, on surveille les ventes.'], chart: 'choch' },
        { t: 'Comment l\'utiliser', pts: ['BOS = je suis la tendance.', 'CHoCH = je prépare le scénario inverse.', 'Sur grande UT d\'abord, puis petite UT pour entrer.'] },
      ],
      ex: [
        { k: 'tapPrice', q: 'Touche le niveau dont la cassure ferait un CHoCH (le dernier creux HL).', chart: P('choch', 30), bare: true, target: (s) => s.ans.p, tol: 1.5, why: 'Le dernier HL : s\'il casse, la tendance haussière est remise en cause.' },
        { k: 'choice', q: 'En tendance baissière, le prix casse le dernier LH vers le haut. C\'est…', opts: ['Un BOS baissier', 'Un CHoCH haussier'], a: 1, why: 'Casser le dernier sommet en baisse = changement de caractère.' },
      ],
      quiz: [
        { q: 'BOS en tendance haussière =', opts: ['Cassure du dernier sommet', 'Cassure du dernier creux'], a: 0 },
        { q: 'Un CHoCH annonce…', opts: ['Un possible changement de tendance', 'La continuation'], a: 0 },
      ],
      mission: ['Sur BTC H4, marque les HH et HL.', 'Mets « BOS » à chaque cassure de sommet.', 'Où serait le prochain CHoCH ? Trace-le.'],
      words: ['BOS', 'CHoCH', 'Structure', 'Swing high', 'Swing low', 'Smart Money'],
    },
    {
      id: 'a3', lvl: 2, emoji: '💧', title: 'La liquidité', min: 6,
      cards: [
        { t: 'Où sont les stops ?', pts: ['Au-dessus des <b>sommets égaux</b>.', 'Sous les <b>creux égaux</b>.', 'Ces paquets d\'ordres = la <b>liquidité</b>.'] },
        { t: 'La chasse aux stops', pts: ['Les gros acteurs vont <b>chercher</b> cette liquidité.', 'Le prix pique au-dessus… <b>déclenche les stops</b>… puis repart.', 'On appelle ça un <b>sweep</b>.'], chart: 'liquidity' },
        { t: 'Comment en profiter', pts: ['Ne mets pas ton SL <b>pile</b> sur un sommet évident.', 'Attends le sweep + une <b>clôture de retour</b> pour entrer.'] },
      ],
      ex: [
        { k: 'tapCandle', q: 'Touche la bougie qui a chassé la liquidité.', chart: C('liquidity', { seed: 98 }), bare: true, target: (s) => s.ans.i, tol: 1, why: 'Elle passe au-dessus des sommets égaux puis revient.' },
        { k: 'tf', q: 'Mettre son stop pile sur un sommet très visible est une bonne idée.', a: false, why: 'C\'est là que tout le monde le met : c\'est une cible.' },
      ],
      quiz: [
        { q: 'Des sommets égaux attirent…', opts: ['Le prix (liquidité)', 'Rien'], a: 0 },
        { q: 'Un sweep, c\'est…', opts: ['Une chasse aux stops', 'Un indicateur'], a: 0 },
      ],
      mission: ['Sur BTC M15, trouve 2 sommets ou 2 creux presque égaux.', 'Regarde si le prix est venu les « piquer ».', 'Note ce qui s\'est passé juste après.'],
      words: ['Liquidité', 'Sweep', 'Stop hunt', 'Equal highs', 'Equal lows'],
    },
    {
      id: 'a4', lvl: 2, emoji: '🧲', title: 'Offre, demande et order blocks', min: 6,
      cards: [
        { t: 'Zone de demande', pts: ['Une zone d\'où le prix est parti <b>très fort</b> vers le haut.', 'Il reste souvent des ordres d\'achat dedans.', 'Quand le prix revient → <b>rebond</b> probable.'] },
        { t: "L'order block", pts: ['La <b>dernière bougie inverse</b> avant une grosse impulsion.', 'Haussier : la dernière rouge avant la grosse montée.', 'On trace une boîte du haut au bas de cette bougie.'], chart: 'orderBlock' },
        { t: 'Bon order block = ', pts: ['Impulsion forte qui fait un <b>BOS</b>.', 'Zone <b>pas encore retestée</b>.', 'Dans le sens de la tendance.'] },
      ],
      ex: [
        { k: 'tapCandle', q: 'Touche l\'order block haussier (la dernière bougie rouge avant l\'explosion).', chart: C('orderBlock'), bare: true, target: () => 14, tol: 1, why: 'Dernière bougie baissière avant l\'impulsion : c\'est l\'OB.' },
        { k: 'predict', q: 'Le prix revient dans l\'order block. La suite ?', chart: P('orderBlock', 31), a: 'up', why: 'Les ordres restants dans la zone font rebondir le prix.' },
      ],
      quiz: [
        { q: 'Un OB haussier est…', opts: ['La dernière bougie rouge avant la hausse', 'La plus grosse bougie verte'], a: 0 },
        { q: 'Une zone déjà testée 4 fois est…', opts: ['Plus faible', 'Plus forte'], a: 0 },
      ],
      mission: ['Sur BTC H1, trouve une grosse impulsion haussière.', 'Encadre la dernière bougie rouge avant (outil <b>Rectangle</b>).', 'Prolonge la boîte à droite et observe.'],
      words: ['Order block', 'Offre', 'Demande', 'Impulsion', 'Mitigation'],
    },
    {
      id: 'a5', lvl: 2, emoji: '🕳️', title: 'Fair Value Gap (FVG)', min: 5,
      cards: [
        { t: 'Le déséquilibre', pts: ['Sur <b>3 bougies</b>, la grosse du milieu laisse un « trou ».', 'Le haut de la bougie 1 ne touche pas le bas de la bougie 3.', 'Ce trou = <b>FVG</b>.'], chart: 'fvg' },
        { t: 'Pourquoi c\'est utile', pts: ['Le prix aime revenir <b>combler</b> ce trou.', 'Ensuite il repart souvent dans le sens de l\'impulsion.', 'Super zone d\'entrée avec un OB ou un Fibo.'] },
      ],
      ex: [
        { k: 'tapPrice', q: 'Touche l\'intérieur du FVG (le trou entre la bougie 1 et la 3).', chart: C('fvg'), bare: true, check: (p, s) => p >= s.ans.p1 - 0.4 && p <= s.ans.p2 + 0.4, why: 'Entre le haut de la bougie 1 et le bas de la bougie 3.' },
        { k: 'predict', q: 'Le FVG est comblé. La suite ?', chart: P('fvg', 29), a: 'up', why: 'Le déséquilibre est rempli : la hausse reprend.' },
      ],
      quiz: [
        { q: 'Un FVG se repère sur…', opts: ['3 bougies', '1 bougie', '20 bougies'], a: 0 },
        { q: 'Le prix revient souvent…', opts: ['Combler le FVG', 'Jamais'], a: 0 },
      ],
      mission: ['Sur BTC M15, trouve une grosse bougie d\'impulsion.', 'Vérifie s\'il y a un trou entre la bougie d\'avant et celle d\'après.', 'Encadre-le et attends.'],
      words: ['FVG', 'Imbalance', 'Comblement'],
    },
    {
      id: 'a6', lvl: 2, emoji: '🔭', title: 'Analyse multi-unités de temps', min: 6,
      cards: [
        { t: 'Méthode Top-Down', pts: ['<b>D1/H4</b> : quelle est la tendance ? Où sont les grosses zones ?', '<b>H1</b> : le prix arrive-t-il sur une zone ?', '<b>M5/M15</b> : je cherche le signal d\'entrée.'], chart: 'mtfDaily' },
        { t: 'L\'entrée parfaite', pts: ['Tendance du haut = haussière.', 'Prix sur un support du haut.', 'Signal en petite UT (CHoCH, marteau, englobante).'], chart: 'mtfH1' },
        { t: 'Piège classique', pts: ['Vendre en M5 alors que le D1 monte fort.', 'Tu nages <b>contre le courant</b> 🌊.'] },
      ],
      ex: [
        { k: 'choice', q: 'D1 haussier, prix sur un support H4, CHoCH haussier en M15. Tu…', opts: ['Achètes', 'Vends', 'Restes à l\'écart'], a: 0, why: 'Tout est aligné : c\'est un setup d\'achat.' },
        { k: 'choice', q: 'D1 baissier, signal d\'achat en M1. Le trade est…', opts: ['Très solide', 'Risqué (contre-tendance)'], a: 1, why: 'Tu vas contre la grande tendance.' },
      ],
      quiz: [
        { q: 'L\'analyse Top-Down commence par…', opts: ['La grande UT', 'La petite UT'], a: 0 },
        { q: 'L\'entrée se cherche sur…', opts: ['La petite UT', 'Le mensuel'], a: 0 },
      ],
      mission: ['Ouvre BTC en D1 : note la tendance.', 'H1 : trace la zone la plus proche.', 'M5 : attends un signal sur cette zone (en démo).'],
      words: ['Top-down', 'Confluence', 'Biais'],
    },
    {
      id: 'a7', lvl: 2, emoji: '🌍', title: 'Sessions et annonces', min: 6,
      cards: [
        { t: 'Les sessions (heure de Paris)', pts: ['🌏 <b>Asie</b> : ~1h–9h, souvent calme.', '🇬🇧 <b>Londres</b> : ~9h–17h30, ça bouge.', '🇺🇸 <b>New York</b> : ~14h30–22h, très volatil.', 'Le chevauchement Londres + NY = le plus de mouvement.'], chart: 'sessions' },
        { t: 'Les grosses annonces 📅', pts: ['<b>CPI</b> : l\'inflation US.', '<b>NFP</b> : l\'emploi US (1er vendredi du mois, 14h30).', '<b>FOMC</b> : décision de taux de la Fed.', 'Elles font <b>exploser</b> la volatilité.'], chart: 'news' },
        { t: 'Ta règle de sécurité', pts: ['Regarde le <b>calendrier économique</b> chaque matin.', 'Pas de nouveau trade <b>15 min avant/après</b> une annonce forte.', 'Géopolitique (guerre, sanctions) = prudence.'] },
      ],
      ex: [
        { k: 'choice', q: 'NFP à 14h30. Il est 14h20. Tu…', opts: ['Ouvres un trade vite', 'Attends après l\'annonce'], a: 1, why: 'Avant une grosse annonce, le prix peut partir n\'importe où.' },
        { k: 'choice', q: 'La session la plus calme en général ?', opts: ['Asie', 'New York'], a: 0, why: 'La nuit (heure de Paris), les volumes sont plus faibles.' },
      ],
      quiz: [
        { q: 'CPI =', opts: ['Inflation', 'Emploi', 'Taux'], a: 0 },
        { q: 'La Fed décide des taux lors du…', opts: ['FOMC', 'NFP'], a: 0 },
      ],
      mission: ['Sur TradingView, ouvre l\'onglet <b>Calendrier économique</b>.', 'Filtre : États-Unis, importance haute.', 'Note les 3 annonces de la semaine.'],
      words: ['Session', 'Volatilité', 'CPI', 'NFP', 'FOMC', 'Calendrier économique'],
    },

    /* ================= NIVEAU 4 : PRO ================= */
    {
      id: 'p1', lvl: 3, emoji: '🧮', title: 'Gestion du risque : la règle du 1 %', min: 7,
      cards: [
        { t: 'La règle', pts: ['Ne risque <b>jamais plus de 1 %</b> de ton capital par trade.', 'Compte de 1 000 € → <b>10 € max</b> de perte par trade.', '10 pertes de suite = seulement −10 %. Tu survis ✅.'] },
        { t: 'Calculer sa taille', pts: ['Taille = <b>Risque en €</b> ÷ <b>Distance au SL</b>.', 'Ex : risque 10 €, SL à 500 $ du prix…', '…taille = 10 ÷ 500 = <b>0,02 BTC</b>.'], tip: 'C\'est le SL qui décide de la taille, pas l\'envie.' },
        { t: 'Pourquoi c\'est vital', pts: ['−50 % demande <b>+100 %</b> pour revenir à zéro.', 'Protéger le capital > gagner vite.', 'Les pros pensent <b>risque</b> d\'abord.'] },
      ],
      ex: [
        { k: 'calc', q: 'Capital 2 000 €. Risque 1 %. Combien de € max de perte par trade ?', a: 20, tol: 0, unit: '€', why: '2 000 × 1 % = 20 €.' },
        { k: 'calc', q: 'Risque 20 $. Stop loss à 400 $ du prix d\'entrée. Taille en BTC ?', a: 0.05, tol: 0.001, unit: 'BTC', why: '20 ÷ 400 = 0,05 BTC.' },
        { k: 'calc', q: 'Tu perds 50 % de ton compte. Combien de % faut-il gagner pour revenir à zéro ?', a: 100, tol: 0, unit: '%', why: 'De 500 à 1 000 = +100 %.' },
      ],
      quiz: [
        { q: 'La taille de position dépend…', opts: ['Du risque et de la distance au SL', 'De l\'envie du moment'], a: 0 },
        { q: 'Risque max conseillé par trade ?', opts: ['1 %', '25 %', '50 %'], a: 0 },
      ],
      mission: ['Pour ton prochain trade démo, calcule la taille AVANT d\'entrer.', 'Capital × 1 % ÷ distance SL.', 'Note le calcul dans ton journal.'],
      words: ['Gestion du risque', 'Taille de position', 'Drawdown', 'Capital'],
    },
    {
      id: 'p2', lvl: 3, emoji: '🎲', title: 'Ratio risque/rendement et espérance', min: 6,
      cards: [
        { t: 'Le ratio R:R', pts: ['Risque 1 pour gagner <b>2 ou 3</b>.', 'R:R 1:2 = SL à 100 $, TP à 200 $.', 'Vise <b>minimum 1:2</b>.'], chart: 'rrTrade' },
        { t: 'Le taux de réussite', pts: ['Avec 1:2, tu peux perdre <b>6 trades sur 10</b> et rester gagnant !', '4 × 2 = 8 gagnés, 6 × 1 = 6 perdus → <b>+2R</b> ✅.'] },
        { t: 'L\'espérance', pts: ['Espérance = (% gain × gain moyen) − (% perte × perte moyenne).', 'Positive = ta stratégie gagne <b>sur la durée</b>.', 'Un trade seul ne veut rien dire : pense <b>100 trades</b>.'] },
      ],
      ex: [
        { k: 'calc', q: 'SL à 300 $, TP à 900 $. Quel est le R (1:?) ?', a: 3, tol: 0, unit: 'R', why: '900 ÷ 300 = 3 → R:R 1:3.' },
        { k: 'calc', q: '10 trades en 1:2. 4 gagnants, 6 perdants. Résultat en R ?', a: 2, tol: 0, unit: 'R', why: '4×2 − 6×1 = +2R.' },
        { k: 'choice', q: 'Winrate 30 % avec R:R 1:3. La stratégie est…', opts: ['Gagnante', 'Perdante'], a: 0, why: '0,3×3 − 0,7×1 = +0,2R par trade.' },
      ],
      quiz: [
        { q: 'R:R minimum conseillé ?', opts: ['1:2', '1:0,5', '2:1'], a: 0 },
        { q: 'L\'espérance se juge sur…', opts: ['Beaucoup de trades', 'Un seul trade'], a: 0 },
      ],
      mission: ['Avec l\'outil <b>Position longue</b>, prépare 3 trades avec R:R ≥ 2.', 'Note-les sans les prendre.', 'Reviens 2 jours après : combien auraient gagné ?'],
      words: ['Risk/Reward', 'Winrate', 'Espérance', 'R multiple'],
    },
    {
      id: 'p3', lvl: 3, emoji: '📋', title: 'Plan de trading et checklist', min: 6,
      cards: [
        { t: 'Ton plan de trading', pts: ['<b>Quoi</b> : quels actifs (ex : BTC seulement).', '<b>Quand</b> : quelles heures (ex : session NY).', '<b>Comment</b> : quel setup exact.', '<b>Combien</b> : 1 % de risque, max 3 trades/jour.'] },
        { t: 'La checklist avant chaque trade ✅', pts: ['Tendance D1/H4 dans mon sens ?', 'Prix sur une zone clé ?', 'Signal d\'entrée clair ?', 'R:R ≥ 2 ? Pas d\'annonce dans 15 min ?'] },
        { t: 'La règle', pts: ['Une case non cochée = <b>pas de trade</b>.', 'Le plan décide, <b>pas les émotions</b>.'] },
      ],
      ex: [
        { k: 'choice', q: 'Tout est OK sauf le R:R qui est de 1:1. Tu…', opts: ['Prends le trade quand même', 'Passes ton tour'], a: 1, why: 'Une case non cochée = pas de trade.' },
        { k: 'tf', q: 'Un plan de trading peut changer à chaque trade selon l\'humeur.', a: false, why: 'Un plan stable = des résultats mesurables.' },
      ],
      quiz: [
        { q: 'Le plan de trading sert à…', opts: ['Décider à l\'avance', 'Improviser'], a: 0 },
        { q: 'Max de trades par jour : utile ?', opts: ['Oui, évite l\'excès', 'Non'], a: 0 },
      ],
      mission: ['Écris ton plan (5 lignes) dans les notes de ton iPhone.', 'Imprime ou garde la checklist à côté de toi.', 'Utilise-la pour chaque trade démo cette semaine.'],
      words: ['Plan de trading', 'Setup', 'Checklist', 'Overtrading'],
    },
    {
      id: 'p4', lvl: 3, emoji: '📓', title: 'Le journal de trading', min: 5,
      cards: [
        { t: 'Pourquoi un journal ?', pts: ['Tu vois <b>ce qui marche</b> et ce qui ne marche pas.', 'Tu repères tes erreurs qui reviennent.', 'Tous les pros en ont un.'], chart: 'equityGood' },
        { t: 'Quoi noter', pts: ['Date, actif, Long/Short, entrée, SL, TP.', 'Résultat en <b>R</b>.', 'Capture d\'écran avant/après.', 'Ton <b>émotion</b> (calme, stressé, FOMO).'] },
        { t: 'Les stats à suivre', pts: ['Winrate, R moyen, espérance.', '<b>Drawdown</b> max (la pire baisse).', 'Meilleur jour/heure, meilleur setup.'] },
      ],
      ex: [
        { k: 'choice', q: 'Ton journal montre que tu perds surtout le vendredi soir. Tu…', opts: ['Arrêtes de trader le vendredi soir', 'Trades plus pour te refaire'], a: 0, why: 'Le journal sert à couper ce qui ne marche pas.' },
      ],
      quiz: [
        { q: 'Le drawdown, c\'est…', opts: ['La plus grosse baisse du capital', 'Le gain max'], a: 0 },
        { q: 'Noter son émotion, c\'est…', opts: ['Utile', 'Inutile'], a: 0 },
      ],
      mission: ['Crée un tableau : Date | Actif | Sens | Entrée | SL | TP | R | Émotion.', 'Remplis-le pour chaque trade démo.', 'Fais le bilan dimanche.'],
      words: ['Journal', 'Drawdown', 'Statistiques', 'Backtest'],
    },
    {
      id: 'p5', lvl: 3, emoji: '🧠', title: 'Psychologie du trader', min: 6,
      cards: [
        { t: 'Le FOMO 😬', pts: ['« Fear Of Missing Out » : peur de rater le mouvement.', 'Tu achètes <b>après</b> une grosse hausse… au pire moment.', 'Solution : pas de setup = pas de trade.'], chart: 'fomo' },
        { t: 'Le revenge trading 😡', pts: ['Après une perte, tu veux <b>te refaire</b> tout de suite.', 'Tu trades plus gros, sans plan.', 'C\'est le chemin le plus rapide vers le crash.'], chart: 'equityBad' },
        { t: 'La discipline', pts: ['Respecte ton SL, toujours.', '2 pertes de suite = <b>pause</b> pour la journée.', 'Une perte fait partie du jeu. Ce n\'est pas un échec.'] },
      ],
      ex: [
        { k: 'choice', q: 'Le BTC vient de faire +8 % en 1 heure. Tu…', opts: ['Achètes vite avant que ça monte encore', 'Attends un pullback sur une zone'], a: 1, why: 'Acheter après une explosion = FOMO.' },
        { k: 'choice', q: 'Tu viens de perdre 2 trades. Tu…', opts: ['Doubles la taille pour te refaire', 'Fais une pause'], a: 1, why: 'La pause évite le revenge trading.' },
      ],
      quiz: [
        { q: 'FOMO =', opts: ['Peur de rater', 'Une figure chartiste'], a: 0 },
        { q: 'Après une perte, la meilleure réaction…', opts: ['Analyser calmement', 'Retrader plus gros'], a: 0 },
      ],
      mission: ['Fixe-toi une règle : 2 pertes = stop pour la journée.', 'Écris-la sur un post-it.', 'Note dans ton journal chaque fois que tu ressens du FOMO.'],
      words: ['FOMO', 'Revenge trading', 'Discipline', 'Biais de confirmation', 'Overtrading'],
    },
    {
      id: 'p6', lvl: 3, emoji: '🧪', title: 'Construire et backtester sa stratégie', min: 7,
      cards: [
        { t: 'Une stratégie = des règles claires', pts: ['Contexte : tendance H4 haussière.', 'Zone : OB ou Fibo 50–61,8 %.', 'Entrée : CHoCH en M5.', 'Sortie : SL sous la zone, TP à 2R.'] },
        { t: 'Le backtest', pts: ['Tester la stratégie <b>sur le passé</b>.', 'TradingView → <b>Replay</b> (mode relecture).', 'Fais au moins <b>50 trades</b> testés.', 'Note tout dans un tableau.'] },
        { t: 'Le forward test', pts: ['Ensuite, en <b>démo</b>, en temps réel, 1 mois.', 'Si les stats tiennent → petit compte réel.', 'Sinon → on ajuste une seule règle à la fois.'] },
      ],
      ex: [
        { k: 'choice', q: 'Combien de trades minimum pour juger une stratégie ?', opts: ['5', '50 et plus', '1'], a: 1, why: 'Il faut un échantillon assez grand.' },
        { k: 'choice', q: 'Ta stratégie perd. Tu changes…', opts: ['Une règle à la fois', 'Tout d\'un coup'], a: 0, why: 'Sinon tu ne sais pas ce qui a amélioré ou empiré.' },
      ],
      quiz: [
        { q: 'Le backtest se fait…', opts: ['Sur le passé', 'En réel avec ton argent'], a: 0 },
        { q: 'Le mode Replay de TradingView sert à…', opts: ['Rejouer le marché bougie par bougie', 'Regarder des vidéos'], a: 0 },
      ],
      mission: ['TradingView → bouton <b>Replay</b> en haut.', 'Reviens 3 mois en arrière sur BTC H1.', 'Avance bougie par bougie et note 10 trades selon tes règles.'],
      words: ['Stratégie', 'Backtest', 'Forward test', 'Replay', 'Échantillon'],
    },
    {
      id: 'p7', lvl: 3, emoji: '🏦', title: 'Fondamentaux et macro', min: 6,
      cards: [
        { t: 'Les taux d\'intérêt', pts: ['Taux qui <b>montent</b> → argent plus cher → souvent mauvais pour BTC et actions.', 'Taux qui <b>baissent</b> → souvent bon pour les actifs risqués.'] },
        { t: 'Ce qui fait bouger le BTC', pts: ['Les annonces de la Fed et l\'inflation US.', 'Les ETF Bitcoin (flux d\'entrée/sortie).', 'Le <b>dollar</b> (DXY) : dollar fort = souvent BTC faible.', 'Les actualités : régulation, piratages, géopolitique.'] },
        { t: 'Technique + fondamental', pts: ['Le fondamental donne le <b>pourquoi</b>.', 'La technique donne le <b>où</b> et le <b>quand</b>.', 'Les pros combinent les deux.'] },
      ],
      ex: [
        { k: 'choice', q: 'La Fed annonce une baisse des taux surprise. Pour le BTC, c\'est plutôt…', opts: ['Positif', 'Négatif'], a: 0, why: 'Argent moins cher = plus d\'appétit pour le risque.' },
        { k: 'choice', q: 'Le dollar (DXY) monte fort. Le BTC a plutôt tendance à…', opts: ['Baisser', 'Monter'], a: 0, why: 'Ils évoluent souvent en sens inverse.' },
      ],
      quiz: [
        { q: 'DXY =', opts: ['L\'indice du dollar', 'Un indicateur RSI'], a: 0 },
        { q: 'La technique répond à…', opts: ['Où et quand', 'Pourquoi'], a: 0 },
      ],
      mission: ['Sur TradingView, ouvre <b>DXY</b> et <b>BTCUSD</b> côte à côte.', 'Compare les 3 derniers mois.', 'Lis 1 news crypto par jour (5 min).'],
      words: ['Taux directeur', 'Fed', 'Inflation', 'DXY', 'ETF', 'Analyse fondamentale'],
    },
    {
      id: 'p8', lvl: 3, emoji: '🏆', title: 'De la démo au réel : la routine pro', min: 6,
      cards: [
        { t: 'Ta routine du matin ☀️', pts: ['Calendrier économique : annonces du jour.', 'D1/H4 : tendance et zones.', 'Plan : « Si le prix fait X, je fais Y ».'] },
        { t: 'Pendant la session', pts: ['Je n\'agis <b>que</b> sur mes setups.', 'Checklist avant chaque trade.', 'Max 3 trades, stop après 2 pertes.'] },
        { t: 'Passer au réel', pts: ['<b>3 mois</b> rentables en démo avec ton plan.', 'Commence <b>petit</b> (argent que tu peux perdre).', 'Même risque 1 % : les émotions sont plus fortes en réel.'], tip: 'Évite les brokers non régulés et les « signaux miracles ».' },
      ],
      ex: [
        { k: 'choice', q: 'Tu es rentable en démo depuis 1 semaine. Tu…', opts: ['Mets toutes tes économies en réel', 'Continues 3 mois en démo'], a: 1, why: '1 semaine ne prouve rien. 3 mois réguliers = solide.' },
        { k: 'choice', q: 'Un influenceur promet +30 % par mois garanti. Tu…', opts: ['T\'abonnes', 'Te méfies : c\'est une arnaque'], a: 1, why: 'Aucun gain n\'est garanti en trading.' },
      ],
      quiz: [
        { q: 'Avant de passer en réel…', opts: ['3 mois réguliers en démo', '1 bon trade'], a: 0 },
        { q: 'Broker régulé en France = vérifié par…', opts: ['L\'AMF / l\'ACPR', 'Personne'], a: 0 },
      ],
      mission: ['Écris ta routine du matin en 5 étapes.', 'Fais-la 5 jours de suite.', 'Bilan avec moi à la fin de la semaine 🎓.'],
      words: ['Routine', 'Compte réel', 'Broker régulé', 'AMF', 'Démo'],
    },
  ];
  TA.TV = TV;
})();
