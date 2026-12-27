// Vocabulario: lo que suma cada unidad además de sus doce palabras. Entra de a poco, por «Palabras nuevas».
// Un renglón por palabra: francés | español | ejemplo con la palabra entre asteriscos | traducción | emoji.
var VOCAB = [
`et|y|Ça va, *et* toi ?|Todo bien, ¿y vos?
très|muy|Je suis *très* fatiguée.|Estoy muy cansada.
bien|bien|Je vais *bien*, merci.|Estoy bien, gracias.|👍
mal|mal|Je vais *mal*.|Estoy mal.|👎
moi|yo, a mí|*Moi*, c'est Léa.|Yo soy Léa.
toi|vos, a vos|Je vais bien, et *toi* ?|Estoy bien, ¿y vos?
où|dónde|*Où* est Paul ?|¿Dónde está Paul?
ici|acá|Anna est *ici*.|Anna está acá.
aussi|también|Moi *aussi*, je suis argentine.|Yo también soy argentina.
madame|señora|Bonjour, *madame* !|¡Buen día, señora!
monsieur|señor|Merci, *monsieur*.|Gracias, señor.
bonne nuit|buenas noches, al irse a dormir|*Bonne nuit*, Anna !|¡Buenas noches, Anna!|🌙
à demain|hasta mañana|Au revoir, *à demain* !|¡Chau, hasta mañana!
à bientôt|hasta pronto|Merci, *à bientôt* !|¡Gracias, hasta pronto!
bienvenue|bienvenida, bienvenido|*Bienvenue* à Toulouse !|¡Bienvenida a Toulouse!
d'accord|de acuerdo|Oui, *d'accord*.|Sí, de acuerdo.|👌
française|francesa|Léa est *française*.|Léa es francesa.
la France|Francia|Toulouse est en *France*.|Toulouse está en Francia.|🗼`,
`la famille|la familia|C'est ma *famille*.|Es mi familia.|👪
le père|el padre|Mon *père* est de Rosario.|Mi padre es de Rosario.
les parents|los padres|Mes *parents* sont ici.|Mis padres están acá.
le fils|el hijo|C'est mon *fils*.|Es mi hijo.
un enfant|un niño|Paul est un *enfant*.|Paul es un niño.|🧒
le copain|el amigo, el novio|C'est mon *copain*.|Es mi novio.
la voisine|la vecina|Ma *voisine* est française.|Mi vecina es francesa.
le professeur|el profesor|Le *professeur* est sympa.|El profesor es simpático.|🧑‍🏫
le médecin|el médico, la médica|Ma mère est *médecin*.|Mi madre es médica.|🩺
petite|chica, baja|La fille est *petite*.|La chica es bajita.
jeune|joven|Il est très *jeune*.|Él es muy joven.
jolie|linda|Ta sœur est *jolie*.|Tu hermana es linda.
contente|contenta|Je suis très *contente*.|Estoy muy contenta.|😄
drôle|gracioso, graciosa|Mon frère est *drôle*.|Mi hermano es gracioso.|🤣
mais|pero|Le chat est petit, *mais* le chien est grand.|El gato es chico, pero el perro es grande.
avec|con|Je suis *avec* ma mère.|Estoy con mi madre.
le chat|el gato|Le *chat* est petit.|El gato es chico.|🐈
le chien|el perro|C'est le *chien* de Paul.|Es el perro de Paul.|🐕`,
`le thé|el té|Je bois du *thé*.|Tomo té.|🍵
la bière|la cerveza|Il boit une *bière*.|Él toma una cerveza.|🍺
le jus|el jugo|Je voudrais un *jus* de pomme.|Quisiera un jugo de manzana.|🧃
le sucre|el azúcar|Un café sans *sucre*, merci.|Un café sin azúcar, gracias.
le sel|la sal|Il n'y a pas de *sel*.|No hay sal.|🧂
le beurre|la manteca|J'aime le pain avec du *beurre*.|Me gusta el pan con manteca.|🧈
un œuf|un huevo|Elle mange un *œuf*.|Ella come un huevo.|🥚
le riz|el arroz|Nous mangeons du *riz*.|Comemos arroz.|🍚
les légumes|las verduras|J'aime les *légumes*.|Me gustan las verduras.|🥦
la tomate|el tomate|Je mange une *tomate*.|Como un tomate.|🍅
le chocolat|el chocolate|J'aime le *chocolat*.|Me gusta el chocolate.|🍫
le gâteau|la torta|Tu aimes le *gâteau* ?|¿Te gusta la torta?|🍰
le petit déjeuner|el desayuno|Je bois du lait au *petit déjeuner*.|Tomo leche en el desayuno.
la faim|el hambre|J'ai *faim* !|¡Tengo hambre!
la soif|la sed|J'ai *soif*.|Tengo sed.
bon|rico, bueno|Le fromage est très *bon*.|El queso es muy rico.|😋
froid|frío|Le café est *froid*.|El café está frío.|❄️
sans|sin|Je voudrais de l'eau *sans* glaçon.|Quisiera agua sin hielo.
beaucoup|mucho|J'aime *beaucoup* le pain.|Me gusta mucho el pan.
l'addition|la cuenta|*L'addition*, s'il vous plaît.|La cuenta, por favor.|🧾`
].map(function (t) { return t.split("\n").map(function (l) { var p = l.split("|"); return [p[0], p[1], p[4] || "", p[2], p[3]]; }); });
