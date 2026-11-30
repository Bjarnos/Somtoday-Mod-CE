import { get, set } from "../../save_version_management";
import { setBackground } from "./wallpaper";
import { winterTheme } from "./winter";
export const christmasAvailable = true;
export function christmasEnabled() { const value = get("christmasTheme"); return christmasAvailable && (value === true || value === "true"); }
function christmasRoom() { return "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1000 560\" preserveAspectRatio=\"xMidYMid slice\"><defs><linearGradient id=\"cw\" x2=\"0\" y2=\"1\"><stop stop-color=\"#344b40\"/><stop offset=\"1\" stop-color=\"#182f28\"/></linearGradient><linearGradient id=\"wood\" x2=\"0\" y2=\"1\"><stop stop-color=\"#a77950\"/><stop offset=\"1\" stop-color=\"#63412f\"/></linearGradient><radialGradient id=\"warm\"><stop stop-color=\"#ffc16b\" stop-opacity=\".38\"/><stop offset=\"1\" stop-color=\"#ffc16b\" stop-opacity=\"0\"/></radialGradient><pattern id=\"brick\" width=\"80\" height=\"34\" patternUnits=\"userSpaceOnUse\"><rect width=\"80\" height=\"34\" fill=\"#9b6050\"/><path d=\"M0 0H80 M0 17H80 M40 0V17 M0 17V34\" stroke=\"#654439\" stroke-width=\"2\"/></pattern><clipPath id=\"christmas-window\"><rect x=\"66\" y=\"108\" width=\"228\" height=\"236\"/></clipPath></defs><rect width=\"1000\" height=\"560\" fill=\"url(#cw)\"/><rect y=\"300\" width=\"1000\" height=\"165\" fill=\"#203a30\"/><path d=\"M0 306H1000 M0 459H1000\" stroke=\"#59715b\" stroke-width=\"9\"/><rect y=\"465\" width=\"1000\" height=\"95\" fill=\"url(#wood)\"/><path d=\"M0 491H1000 M0 524H1000 M0 552H1000 M150 465L100 560 M320 465L290 560 M500 465V560 M680 465L710 560 M850 465L900 560\" stroke=\"#3b2b24\" opacity=\".35\" fill=\"none\"/><rect x=\"52\" y=\"94\" width=\"256\" height=\"264\" rx=\"5\" fill=\"#c8a47c\"/><g clip-path=\"url(#christmas-window)\"><rect x=\"66\" y=\"108\" width=\"228\" height=\"236\" fill=\"#233b58\"/><circle cx=\"247\" cy=\"146\" r=\"26\" fill=\"#e9e2c7\"/><path d=\"M50 310Q120 265 190 310T310 285V360H50Z\" fill=\"#9db5c9\"/><path d=\"M50 332Q140 292 220 325T310 310V360H50Z\" fill=\"#e3edf1\"/><circle class=\"snow\" cx=\"66.03925706820527\" cy=\"318.9441960393191\" r=\"2.2466341765814617\" fill=\"white\" style=\"animation-duration:5.812726120842959s;animation-delay:-10.092309122948121s\"/><circle class=\"snow\" cx=\"252.2992786217012\" cy=\"116.25564738561197\" r=\"2.870047542206034\" fill=\"white\" style=\"animation-duration:13.50068835564921s;animation-delay:-7.885411949774907s\"/><circle class=\"snow\" cx=\"165.64642068913506\" cy=\"208.8098037768201\" r=\"1.5624752289440833\" fill=\"white\" style=\"animation-duration:11.845277884437365s;animation-delay:-2.466183593713764s\"/><circle class=\"snow\" cx=\"214.97616976917544\" cy=\"288.607602129042\" r=\"1.338720193290487\" fill=\"white\" style=\"animation-duration:8.91629884946919s;animation-delay:-6.587409155716844s\"/><circle class=\"snow\" cx=\"108.10964788035939\" cy=\"133.7239225756954\" r=\"2.9149722857004834\" fill=\"white\" style=\"animation-duration:9.226425956108805s;animation-delay:-8.61940227664048s\"/><circle class=\"snow\" cx=\"201.07474837222824\" cy=\"113.4817128132478\" r=\"1.7724343411496069\" fill=\"white\" style=\"animation-duration:6.3678726564943195s;animation-delay:-5.966703088938586s\"/><circle class=\"snow\" cx=\"72.16928573612556\" cy=\"289.33222204695096\" r=\"2.5479317212234864\" fill=\"white\" style=\"animation-duration:5.397973714116017s;animation-delay:-2.7132204522905967s\"/><circle class=\"snow\" cx=\"116.42287826837175\" cy=\"324.65944447212826\" r=\"2.2820613818625275\" fill=\"white\" style=\"animation-duration:12.225402335741279s;animation-delay:-0.5243105834928856s\"/><circle class=\"snow\" cx=\"165.14705017169334\" cy=\"253.4010860237298\" r=\"2.797057634125025\" fill=\"white\" style=\"animation-duration:10.16445532681628s;animation-delay:-4.6677210240940195s\"/><circle class=\"snow\" cx=\"202.59238887047042\" cy=\"319.44745638195775\" r=\"1.9271136573176428\" fill=\"white\" style=\"animation-duration:13.996573419308557s;animation-delay:-8.41471294053584s\"/><circle class=\"snow\" cx=\"262.737805826933\" cy=\"228.3833239043054\" r=\"1.4620750818690635\" fill=\"white\" style=\"animation-duration:5.431554380073936s;animation-delay:-12.65361362632998s\"/><circle class=\"snow\" cx=\"217.2001172840596\" cy=\"273.9982525994993\" r=\"2.496876608346066\" fill=\"white\" style=\"animation-duration:5.023204125474768s;animation-delay:-4.653812884657556s\"/><circle class=\"snow\" cx=\"271.7399111584481\" cy=\"131.48286951122938\" r=\"1.716846400274358\" fill=\"white\" style=\"animation-duration:5.168522350102906s;animation-delay:-9.88577050151572s\"/><circle class=\"snow\" cx=\"263.7870518741138\" cy=\"309.82228150117317\" r=\"2.992247374724712\" fill=\"white\" style=\"animation-duration:12.657321492050457s;animation-delay:-8.714715165418905s\"/><circle class=\"snow\" cx=\"69.5467874703681\" cy=\"214.4660325285355\" r=\"1.1915992126761001\" fill=\"white\" style=\"animation-duration:5.9358535124621605s;animation-delay:-9.162197257933299s\"/><circle class=\"snow\" cx=\"115.66025795492355\" cy=\"273.5679202739\" r=\"1.2036952833662253\" fill=\"white\" style=\"animation-duration:11.779823912670754s;animation-delay:-13.223000400337856s\"/><circle class=\"snow\" cx=\"114.33157807604017\" cy=\"286.8970301127513\" r=\"1.6981788560273958\" fill=\"white\" style=\"animation-duration:6.31414963599022s;animation-delay:-1.4201165807527103s\"/><circle class=\"snow\" cx=\"259.78978414730625\" cy=\"154.477678294516\" r=\"2.9181279316163287\" fill=\"white\" style=\"animation-duration:13.89266004035839s;animation-delay:-7.6802418053523835s\"/><circle class=\"snow\" cx=\"95.7055102222159\" cy=\"282.4229470558571\" r=\"2.444670913482397\" fill=\"white\" style=\"animation-duration:7.628193043930546s;animation-delay:-0.06298341884416687s\"/><circle class=\"snow\" cx=\"205.44350551229135\" cy=\"123.5233606973306\" r=\"2.0264681358944943\" fill=\"white\" style=\"animation-duration:13.32481990443767s;animation-delay:-1.941541597219902s\"/><circle class=\"snow\" cx=\"253.11674144822953\" cy=\"177.42697724952689\" r=\"1.637344345747188\" fill=\"white\" style=\"animation-duration:13.308885378441254s;animation-delay:-5.3457529411398585s\"/><circle class=\"snow\" cx=\"197.4205311552717\" cy=\"262.0905346041967\" r=\"2.4543651926584378\" fill=\"white\" style=\"animation-duration:11.821068546651428s;animation-delay:-13.531876665322052s\"/><circle class=\"snow\" cx=\"70.08957196031211\" cy=\"217.13544352591757\" r=\"1.401689322852385\" fill=\"white\" style=\"animation-duration:10.366021310149701s;animation-delay:-10.453581733840322s\"/><circle class=\"snow\" cx=\"185.6706963701503\" cy=\"229.51297708484947\" r=\"2.3610666530956825\" fill=\"white\" style=\"animation-duration:11.512573606107651s;animation-delay:-12.171596657564676s\"/><circle class=\"snow\" cx=\"66.40752865765594\" cy=\"117.66166323128233\" r=\"1.1319824420530267\" fill=\"white\" style=\"animation-duration:6.030066133490794s;animation-delay:-8.277897568548982s\"/><circle class=\"snow\" cx=\"206.45507781601282\" cy=\"257.5627784196114\" r=\"1.5560754102450214\" fill=\"white\" style=\"animation-duration:13.817389946345887s;animation-delay:-13.802177254949779s\"/><circle class=\"snow\" cx=\"183.1451613237826\" cy=\"189.4886975444335\" r=\"1.614742621134381\" fill=\"white\" style=\"animation-duration:13.906550324944105s;animation-delay:-6.8309287442038436s\"/><circle class=\"snow\" cx=\"186.83029101082604\" cy=\"342.65544067074336\" r=\"1.4914521456190628\" fill=\"white\" style=\"animation-duration:13.26295138814624s;animation-delay:-8.43730311488607s\"/><circle class=\"snow\" cx=\"289.9847879260708\" cy=\"112.48262692637864\" r=\"1.470430098693087\" fill=\"white\" style=\"animation-duration:7.334009306195196s;animation-delay:-8.857969901924008s\"/><circle class=\"snow\" cx=\"292.37373522779615\" cy=\"136.32825334385421\" r=\"1.8555419504901125\" fill=\"white\" style=\"animation-duration:9.92102849293548s;animation-delay:-10.462481192528495s\"/><circle class=\"snow\" cx=\"113.57713174427727\" cy=\"142.00597084220777\" r=\"2.54535546598274\" fill=\"white\" style=\"animation-duration:8.551925473637844s;animation-delay:-0.3288995597180443s\"/><circle class=\"snow\" cx=\"258.4140886647692\" cy=\"293.8895287336267\" r=\"1.6551646276634022\" fill=\"white\" style=\"animation-duration:11.083537124601909s;animation-delay:-9.346482731097602s\"/><circle class=\"snow\" cx=\"169.17425964920514\" cy=\"221.63392153085857\" r=\"2.1298234672890155\" fill=\"white\" style=\"animation-duration:9.24356626916843s;animation-delay:-8.739555865870582s\"/><circle class=\"snow\" cx=\"256.794270900448\" cy=\"198.37456852494483\" r=\"1.2489254131209688\" fill=\"white\" style=\"animation-duration:12.602382458561278s;animation-delay:-0.376414950180992s\"/><circle class=\"snow\" cx=\"268.041673840043\" cy=\"222.28634292180016\" r=\"1.0556397177538088\" fill=\"white\" style=\"animation-duration:10.115313297191316s;animation-delay:-7.887578058004182s\"/><circle class=\"snow\" cx=\"74.54056855688829\" cy=\"241.87383160827395\" r=\"2.9448122055944115\" fill=\"white\" style=\"animation-duration:7.064327413711849s;animation-delay:-0.23464350785810664s\"/><circle class=\"snow\" cx=\"223.2131098738001\" cy=\"332.3424787467078\" r=\"2.5935618298098264\" fill=\"white\" style=\"animation-duration:9.471531261909535s;animation-delay:-4.706984976635773s\"/><circle class=\"snow\" cx=\"233.68589488402282\" cy=\"332.44357246553693\" r=\"2.9925629515166223\" fill=\"white\" style=\"animation-duration:9.524867629411103s;animation-delay:-13.144829463746785s\"/><circle class=\"snow\" cx=\"149.8518399874921\" cy=\"138.92290380733223\" r=\"1.4173244901082127\" fill=\"white\" style=\"animation-duration:13.877173619287635s;animation-delay:-8.799807904660613s\"/><circle class=\"snow\" cx=\"104.62081627483518\" cy=\"327.49980242340814\" r=\"2.84050279848301\" fill=\"white\" style=\"animation-duration:10.98740346775735s;animation-delay:-2.006795152093654s\"/><circle class=\"snow\" cx=\"101.92826016243932\" cy=\"213.85692029719098\" r=\"2.4344019905824226\" fill=\"white\" style=\"animation-duration:13.974150734475884s;animation-delay:-10.191057856283644s\"/><circle class=\"snow\" cx=\"149.21007482111924\" cy=\"302.3144490263958\" r=\"1.6351253104559729\" fill=\"white\" style=\"animation-duration:7.479917750917337s;animation-delay:-1.520772816390159s\"/><circle class=\"snow\" cx=\"222.81066541597744\" cy=\"175.1292128707884\" r=\"2.3617010113604837\" fill=\"white\" style=\"animation-duration:5.490040710424092s;animation-delay:-1.7332312631109876s\"/><circle class=\"snow\" cx=\"235.66195116083227\" cy=\"253.33993765587914\" r=\"2.087560867465828\" fill=\"white\" style=\"animation-duration:7.859747741771745s;animation-delay:-5.880460378658241s\"/><circle class=\"snow\" cx=\"178.33208406173256\" cy=\"237.7346088912965\" r=\"1.386200305254292\" fill=\"white\" style=\"animation-duration:8.908386839976714s;animation-delay:-9.734074760104564s\"/><circle class=\"snow\" cx=\"238.53888726073265\" cy=\"270.5897066120941\" r=\"1.0101612666669122\" fill=\"white\" style=\"animation-duration:8.511839918564931s;animation-delay:-2.3232398323357293s\"/><circle class=\"snow\" cx=\"77.26746794174773\" cy=\"244.97698456653254\" r=\"2.9337255060364145\" fill=\"white\" style=\"animation-duration:5.560609793085889s;animation-delay:-12.707010391497523s\"/><circle class=\"snow\" cx=\"240.6422983532037\" cy=\"283.04205114722345\" r=\"2.625030774448547\" fill=\"white\" style=\"animation-duration:13.515017705278014s;animation-delay:-4.515112945118506s\"/><circle class=\"snow\" cx=\"155.624660166737\" cy=\"267.05512137853316\" r=\"1.5713983814098866\" fill=\"white\" style=\"animation-duration:11.71668360182861s;animation-delay:-0.4686825631506194s\"/><circle class=\"snow\" cx=\"214.97909020864364\" cy=\"339.41366778473076\" r=\"1.7585971014381374\" fill=\"white\" style=\"animation-duration:12.836677418480011s;animation-delay:-7.83591261219043s\"/><circle class=\"snow\" cx=\"68.98473309119453\" cy=\"112.563767696062\" r=\"1.0274887094402168\" fill=\"white\" style=\"animation-duration:5.012328027753312s;animation-delay:-0.30669714431590267s\"/><circle class=\"snow\" cx=\"109.30215928298522\" cy=\"111.51005401439501\" r=\"2.944727287602018\" fill=\"white\" style=\"animation-duration:9.641852272042005s;animation-delay:-5.61732299328657s\"/><circle class=\"snow\" cx=\"201.94578444023887\" cy=\"162.6516866416911\" r=\"1.160147346630761\" fill=\"white\" style=\"animation-duration:12.184046704407802s;animation-delay:-11.313494860806266s\"/><circle class=\"snow\" cx=\"259.9323307266144\" cy=\"274.3205054431784\" r=\"2.396059182191295\" fill=\"white\" style=\"animation-duration:12.050037900940533s;animation-delay:-7.757557278386111s\"/><circle class=\"snow\" cx=\"282.0328961759959\" cy=\"307.6539608387528\" r=\"2.1535577704913718\" fill=\"white\" style=\"animation-duration:13.304518918182943s;animation-delay:-3.188045623334146s\"/><circle class=\"snow\" cx=\"122.71974528241891\" cy=\"129.48734623263002\" r=\"1.4900689136656322\" fill=\"white\" style=\"animation-duration:7.647043902262601s;animation-delay:-2.9040127316974162s\"/><circle class=\"snow\" cx=\"126.94084382659796\" cy=\"166.75384954863873\" r=\"1.4402488472127584\" fill=\"white\" style=\"animation-duration:10.680687971730105s;animation-delay:-5.168708016708823s\"/><circle class=\"snow\" cx=\"73.74608543875911\" cy=\"108.47403831988295\" r=\"2.5183223921425277\" fill=\"white\" style=\"animation-duration:7.000001327600331s;animation-delay:-12.479153522513412s\"/><circle class=\"snow\" cx=\"117.02726123622956\" cy=\"218.94028493526406\" r=\"2.4692280252786483\" fill=\"white\" style=\"animation-duration:10.919393862094449s;animation-delay:-1.9485514554886854s\"/><circle class=\"snow\" cx=\"119.8130876299986\" cy=\"303.18007097913886\" r=\"2.9275673422625137\" fill=\"white\" style=\"animation-duration:7.809446327299553s;animation-delay:-6.78910232558339s\"/><circle class=\"snow\" cx=\"138.35394473204107\" cy=\"241.2666240955082\" r=\"2.458908247509463\" fill=\"white\" style=\"animation-duration:13.419121511941366s;animation-delay:-3.383724086630961s\"/><circle class=\"snow\" cx=\"102.65464810685006\" cy=\"342.6240908403993\" r=\"1.0262267338234123\" fill=\"white\" style=\"animation-duration:8.567219165417933s;animation-delay:-8.170576056544938s\"/><circle class=\"snow\" cx=\"243.05474114094613\" cy=\"243.6320525797233\" r=\"1.3720992153380527\" fill=\"white\" style=\"animation-duration:13.421804839941583s;animation-delay:-3.537247619376167s\"/><circle class=\"snow\" cx=\"172.194889928305\" cy=\"142.69099081246694\" r=\"2.114259196032891\" fill=\"white\" style=\"animation-duration:11.094384761571131s;animation-delay:-12.949514240468627s\"/><circle class=\"snow\" cx=\"269.34081562950314\" cy=\"167.09138278062053\" r=\"1.515850795673137\" fill=\"white\" style=\"animation-duration:13.569452952858738s;animation-delay:-13.682322417237947s\"/></g><path d=\"M180 108V344 M66 226H294\" stroke=\"#b58e65\" stroke-width=\"9\"/><rect x=\"40\" y=\"349\" width=\"280\" height=\"13\" rx=\"3\" fill=\"#b88e65\"/><path d=\"M38 86H322\" stroke=\"#c5a16d\" stroke-width=\"8\" stroke-linecap=\"round\"/><path d=\"M44 94H112Q101 198 72 235L83 342H44Z M316 94H248Q259 198 288 235L277 342H316Z\" fill=\"#8e333c\"/><path d=\"M59 96Q66 180 55 229L62 340 M85 96Q90 177 70 230 M301 96Q294 180 305 229L298 340 M275 96Q270 177 290 230\" stroke=\"#b95151\" stroke-width=\"5\" fill=\"none\"/><path d=\"M43 235Q62 244 78 233 M282 233Q300 244 317 235\" stroke=\"#dcb56b\" stroke-width=\"6\" fill=\"none\"/><ellipse cx=\"500\" cy=\"440\" rx=\"240\" ry=\"155\" fill=\"url(#warm)\" class=\"light\"/><rect x=\"350\" y=\"246\" width=\"300\" height=\"222\" rx=\"4\" fill=\"url(#brick)\"/><rect x=\"334\" y=\"235\" width=\"332\" height=\"19\" rx=\"3\" fill=\"url(#wood)\"/><path d=\"M401 466V354A99 99 0 0 1 599 354V466Z\" fill=\"#5e4034\"/><path d=\"M414 466V356A86 86 0 0 1 586 356V466Z\" fill=\"#211b1b\"/><ellipse cx=\"500\" cy=\"427\" rx=\"86\" ry=\"68\" fill=\"url(#warm)\"/><path class=\"flame\" d=\"M446 448Q420 407 466 370Q454 403 481 394Q460 349 500 322Q488 365 522 393Q539 385 537 364Q580 413 554 448Z\" fill=\"#d94b25\"/><path class=\"flame\" d=\"M458 450Q441 420 479 393Q477 422 494 407Q481 374 509 351Q501 393 530 412Q543 399 544 390Q568 426 541 450Z\" fill=\"#ffb64d\"/><path class=\"flame\" d=\"M479 450Q468 431 495 410Q490 430 506 425Q515 411 515 400Q541 434 523 450Z\" fill=\"#fff1a0\"/><circle class=\"ember\" cx=\"510.2449515323364\" cy=\"432\" r=\"2\" fill=\"#ffd47a\" style=\"animation-delay:-2.508765149167164s\"/><circle class=\"ember\" cx=\"535.0896547339343\" cy=\"432\" r=\"2\" fill=\"#ffd47a\" style=\"animation-delay:-1.1935167462534815s\"/><circle class=\"ember\" cx=\"498.29211419368727\" cy=\"432\" r=\"2\" fill=\"#ffd47a\" style=\"animation-delay:-2.0836219988221405s\"/><circle class=\"ember\" cx=\"471.5982454324133\" cy=\"432\" r=\"2\" fill=\"#ffd47a\" style=\"animation-delay:-1.9391618463858786s\"/><circle class=\"ember\" cx=\"526.4840588655715\" cy=\"432\" r=\"2\" fill=\"#ffd47a\" style=\"animation-delay:-1.409150762208342s\"/><circle class=\"ember\" cx=\"502.582944949429\" cy=\"432\" r=\"2\" fill=\"#ffd47a\" style=\"animation-delay:-0.43334118948939315s\"/><circle class=\"ember\" cx=\"517.74324661947\" cy=\"432\" r=\"2\" fill=\"#ffd47a\" style=\"animation-delay:-0.40297250375290056s\"/><circle class=\"ember\" cx=\"506.90321533330865\" cy=\"432\" r=\"2\" fill=\"#ffd47a\" style=\"animation-delay:-2.3377540094488087s\"/><circle class=\"ember\" cx=\"530.1769814967071\" cy=\"432\" r=\"2\" fill=\"#ffd47a\" style=\"animation-delay:-0.9198005683346655s\"/><circle class=\"ember\" cx=\"462.35072001924306\" cy=\"432\" r=\"2\" fill=\"#ffd47a\" style=\"animation-delay:-2.5706761281800814s\"/><circle class=\"ember\" cx=\"522.7649686032743\" cy=\"432\" r=\"2\" fill=\"#ffd47a\" style=\"animation-delay:-0.4060243211714665s\"/><circle class=\"ember\" cx=\"514.6870914356257\" cy=\"432\" r=\"2\" fill=\"#ffd47a\" style=\"animation-delay:-0.2229659460591925s\"/><path d=\"M449 449L550 437 M451 438L549 452\" stroke=\"#51362b\" stroke-width=\"15\" stroke-linecap=\"round\"/><rect x=\"332\" y=\"462\" width=\"336\" height=\"15\" rx=\"4\" fill=\"#9e7960\"/><path d=\"M378 250h30v38q0 22 -29 22q-22 0 -22 -14q0 -12 21 -13Z\" fill=\"#b74649\"/><rect x=\"375\" y=\"247\" width=\"36\" height=\"12\" rx=\"3\" fill=\"#f2e6cf\"/><path d=\"M448 250h30v38q0 22 -29 22q-22 0 -22 -14q0 -12 21 -13Z\" fill=\"#b74649\"/><rect x=\"445\" y=\"247\" width=\"36\" height=\"12\" rx=\"3\" fill=\"#f2e6cf\"/><path d=\"M518 250h30v38q0 22 -29 22q-22 0 -22 -14q0 -12 21 -13Z\" fill=\"#b74649\"/><rect x=\"515\" y=\"247\" width=\"36\" height=\"12\" rx=\"3\" fill=\"#f2e6cf\"/><path d=\"M588 250h30v38q0 22 -29 22q-22 0 -22 -14q0 -12 21 -13Z\" fill=\"#b74649\"/><rect x=\"585\" y=\"247\" width=\"36\" height=\"12\" rx=\"3\" fill=\"#f2e6cf\"/><ellipse cx=\"347\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"357\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><ellipse cx=\"367\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"377\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><ellipse cx=\"387\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"397\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><ellipse cx=\"407\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"417\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><ellipse cx=\"427\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"437\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><ellipse cx=\"447\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"457\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><ellipse cx=\"467\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"477\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><ellipse cx=\"487\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"497\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><ellipse cx=\"507\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"517\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><ellipse cx=\"527\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"537\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><ellipse cx=\"547\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"557\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><ellipse cx=\"567\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"577\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><ellipse cx=\"587\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"597\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><ellipse cx=\"607\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"617\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><ellipse cx=\"627\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"637\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><ellipse cx=\"647\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#4b8050\"/><ellipse cx=\"657\" cy=\"239\" rx=\"13\" ry=\"6\" fill=\"#356c45\"/><rect x=\"372\" y=\"207\" width=\"12\" height=\"28\" rx=\"3\" fill=\"#f4e5cb\"/><path class=\"flame\" d=\"M378 204q-10 -9 0 -20q10 11 0 20\" fill=\"#ffd36c\"/><rect x=\"392\" y=\"207\" width=\"12\" height=\"28\" rx=\"3\" fill=\"#f4e5cb\"/><path class=\"flame\" d=\"M398 204q-10 -9 0 -20q10 11 0 20\" fill=\"#ffd36c\"/><rect x=\"614\" y=\"207\" width=\"12\" height=\"28\" rx=\"3\" fill=\"#f4e5cb\"/><path class=\"flame\" d=\"M620 204q-10 -9 0 -20q10 11 0 20\" fill=\"#ffd36c\"/><rect x=\"632\" y=\"207\" width=\"12\" height=\"28\" rx=\"3\" fill=\"#f4e5cb\"/><path class=\"flame\" d=\"M638 204q-10 -9 0 -20q10 11 0 20\" fill=\"#ffd36c\"/><circle cx=\"500\" cy=\"143\" r=\"52\" fill=\"none\" stroke=\"#386a45\" stroke-width=\"26\"/><ellipse cx=\"552\" cy=\"143\" rx=\"8\" ry=\"17\" transform=\"rotate(35 552 143)\" fill=\"#4c8050\"/><circle cx=\"552\" cy=\"143\" r=\"4\" fill=\"#c74b49\"/><ellipse cx=\"551.3597937109472\" cy=\"151.134592182092\" rx=\"8\" ry=\"17\" transform=\"rotate(44 551.3597937109472 151.134592182092)\" fill=\"#386a45\"/><ellipse cx=\"549.454938847348\" cy=\"159.06888370749726\" rx=\"8\" ry=\"17\" transform=\"rotate(53 549.454938847348 159.06888370749726)\" fill=\"#4c8050\"/><ellipse cx=\"546.3323392577952\" cy=\"166.60750598645643\" rx=\"8\" ry=\"17\" transform=\"rotate(62 546.3323392577952 166.60750598645643)\" fill=\"#386a45\"/><ellipse cx=\"542.0688837074972\" cy=\"173.5648331192086\" rx=\"8\" ry=\"17\" transform=\"rotate(71 542.0688837074972 173.5648331192086)\" fill=\"#4c8050\"/><circle cx=\"542.0688837074972\" cy=\"173.5648331192086\" r=\"4\" fill=\"#c74b49\"/><ellipse cx=\"536.7695526217004\" cy=\"179.76955262170048\" rx=\"8\" ry=\"17\" transform=\"rotate(80 536.7695526217004 179.76955262170048)\" fill=\"#386a45\"/><ellipse cx=\"530.5648331192086\" cy=\"185.06888370749726\" rx=\"8\" ry=\"17\" transform=\"rotate(89 530.5648331192086 185.06888370749726)\" fill=\"#4c8050\"/><ellipse cx=\"523.6075059864564\" cy=\"189.33233925779513\" rx=\"8\" ry=\"17\" transform=\"rotate(98 523.6075059864564 189.33233925779513)\" fill=\"#386a45\"/><ellipse cx=\"516.0688837074973\" cy=\"192.454938847348\" rx=\"8\" ry=\"17\" transform=\"rotate(107 516.0688837074973 192.454938847348)\" fill=\"#4c8050\"/><circle cx=\"516.0688837074973\" cy=\"192.454938847348\" r=\"4\" fill=\"#c74b49\"/><ellipse cx=\"508.13459218209204\" cy=\"194.35979371094717\" rx=\"8\" ry=\"17\" transform=\"rotate(116 508.13459218209204 194.35979371094717)\" fill=\"#386a45\"/><ellipse cx=\"500\" cy=\"195\" rx=\"8\" ry=\"17\" transform=\"rotate(125 500 195)\" fill=\"#4c8050\"/><ellipse cx=\"491.865407817908\" cy=\"194.35979371094717\" rx=\"8\" ry=\"17\" transform=\"rotate(134 491.865407817908 194.35979371094717)\" fill=\"#386a45\"/><ellipse cx=\"483.93111629250274\" cy=\"192.454938847348\" rx=\"8\" ry=\"17\" transform=\"rotate(143 483.93111629250274 192.454938847348)\" fill=\"#4c8050\"/><circle cx=\"483.93111629250274\" cy=\"192.454938847348\" r=\"4\" fill=\"#c74b49\"/><ellipse cx=\"476.39249401354357\" cy=\"189.33233925779513\" rx=\"8\" ry=\"17\" transform=\"rotate(152 476.39249401354357 189.33233925779513)\" fill=\"#386a45\"/><ellipse cx=\"469.4351668807914\" cy=\"185.06888370749726\" rx=\"8\" ry=\"17\" transform=\"rotate(161 469.4351668807914 185.06888370749726)\" fill=\"#4c8050\"/><ellipse cx=\"463.2304473782995\" cy=\"179.76955262170048\" rx=\"8\" ry=\"17\" transform=\"rotate(170 463.2304473782995 179.76955262170048)\" fill=\"#386a45\"/><ellipse cx=\"457.93111629250274\" cy=\"173.5648331192086\" rx=\"8\" ry=\"17\" transform=\"rotate(179 457.93111629250274 173.5648331192086)\" fill=\"#4c8050\"/><circle cx=\"457.93111629250274\" cy=\"173.5648331192086\" r=\"4\" fill=\"#c74b49\"/><ellipse cx=\"453.6676607422049\" cy=\"166.60750598645643\" rx=\"8\" ry=\"17\" transform=\"rotate(188 453.6676607422049 166.60750598645643)\" fill=\"#386a45\"/><ellipse cx=\"450.545061152652\" cy=\"159.06888370749726\" rx=\"8\" ry=\"17\" transform=\"rotate(197 450.545061152652 159.06888370749726)\" fill=\"#4c8050\"/><ellipse cx=\"448.64020628905286\" cy=\"151.134592182092\" rx=\"8\" ry=\"17\" transform=\"rotate(206 448.64020628905286 151.134592182092)\" fill=\"#386a45\"/><ellipse cx=\"448\" cy=\"143\" rx=\"8\" ry=\"17\" transform=\"rotate(215 448 143)\" fill=\"#4c8050\"/><circle cx=\"448\" cy=\"143\" r=\"4\" fill=\"#c74b49\"/><ellipse cx=\"448.64020628905286\" cy=\"134.865407817908\" rx=\"8\" ry=\"17\" transform=\"rotate(224 448.64020628905286 134.865407817908)\" fill=\"#386a45\"/><ellipse cx=\"450.545061152652\" cy=\"126.93111629250276\" rx=\"8\" ry=\"17\" transform=\"rotate(232.99999999999997 450.545061152652 126.93111629250276)\" fill=\"#4c8050\"/><ellipse cx=\"453.6676607422049\" cy=\"119.39249401354357\" rx=\"8\" ry=\"17\" transform=\"rotate(241.99999999999997 453.6676607422049 119.39249401354357)\" fill=\"#386a45\"/><ellipse cx=\"457.93111629250274\" cy=\"112.4351668807914\" rx=\"8\" ry=\"17\" transform=\"rotate(251 457.93111629250274 112.4351668807914)\" fill=\"#4c8050\"/><circle cx=\"457.93111629250274\" cy=\"112.4351668807914\" r=\"4\" fill=\"#c74b49\"/><ellipse cx=\"463.2304473782995\" cy=\"106.23044737829953\" rx=\"8\" ry=\"17\" transform=\"rotate(260 463.2304473782995 106.23044737829953)\" fill=\"#386a45\"/><ellipse cx=\"469.43516688079137\" cy=\"100.93111629250274\" rx=\"8\" ry=\"17\" transform=\"rotate(269 469.43516688079137 100.93111629250274)\" fill=\"#4c8050\"/><ellipse cx=\"476.39249401354357\" cy=\"96.66766074220487\" rx=\"8\" ry=\"17\" transform=\"rotate(278 476.39249401354357 96.66766074220487)\" fill=\"#386a45\"/><ellipse cx=\"483.93111629250274\" cy=\"93.54506115265201\" rx=\"8\" ry=\"17\" transform=\"rotate(287 483.93111629250274 93.54506115265201)\" fill=\"#4c8050\"/><circle cx=\"483.93111629250274\" cy=\"93.54506115265201\" r=\"4\" fill=\"#c74b49\"/><ellipse cx=\"491.86540781790796\" cy=\"91.64020628905284\" rx=\"8\" ry=\"17\" transform=\"rotate(296 491.86540781790796 91.64020628905284)\" fill=\"#386a45\"/><ellipse cx=\"500\" cy=\"91\" rx=\"8\" ry=\"17\" transform=\"rotate(305 500 91)\" fill=\"#4c8050\"/><ellipse cx=\"508.134592182092\" cy=\"91.64020628905283\" rx=\"8\" ry=\"17\" transform=\"rotate(314 508.134592182092 91.64020628905283)\" fill=\"#386a45\"/><ellipse cx=\"516.0688837074972\" cy=\"93.54506115265201\" rx=\"8\" ry=\"17\" transform=\"rotate(323 516.0688837074972 93.54506115265201)\" fill=\"#4c8050\"/><circle cx=\"516.0688837074972\" cy=\"93.54506115265201\" r=\"4\" fill=\"#c74b49\"/><ellipse cx=\"523.6075059864564\" cy=\"96.66766074220487\" rx=\"8\" ry=\"17\" transform=\"rotate(332 523.6075059864564 96.66766074220487)\" fill=\"#386a45\"/><ellipse cx=\"530.5648331192086\" cy=\"100.93111629250274\" rx=\"8\" ry=\"17\" transform=\"rotate(341 530.5648331192086 100.93111629250274)\" fill=\"#4c8050\"/><ellipse cx=\"536.7695526217004\" cy=\"106.23044737829952\" rx=\"8\" ry=\"17\" transform=\"rotate(350 536.7695526217004 106.23044737829952)\" fill=\"#386a45\"/><ellipse cx=\"542.0688837074972\" cy=\"112.43516688079139\" rx=\"8\" ry=\"17\" transform=\"rotate(359 542.0688837074972 112.43516688079139)\" fill=\"#4c8050\"/><circle cx=\"542.0688837074972\" cy=\"112.43516688079139\" r=\"4\" fill=\"#c74b49\"/><ellipse cx=\"546.3323392577952\" cy=\"119.39249401354355\" rx=\"8\" ry=\"17\" transform=\"rotate(368 546.3323392577952 119.39249401354355)\" fill=\"#386a45\"/><ellipse cx=\"549.454938847348\" cy=\"126.93111629250272\" rx=\"8\" ry=\"17\" transform=\"rotate(377 549.454938847348 126.93111629250272)\" fill=\"#4c8050\"/><ellipse cx=\"551.3597937109472\" cy=\"134.865407817908\" rx=\"8\" ry=\"17\" transform=\"rotate(386 551.3597937109472 134.865407817908)\" fill=\"#386a45\"/><path d=\"M500 184Q466 158 468 181Q466 205 500 191Q534 205 532 181Q534 158 500 184Z\" fill=\"#bd4348\"/><rect x=\"807\" y=\"410\" width=\"29\" height=\"63\" fill=\"#79503a\"/><path d=\"M821 104Q779 183 737 209Q821 231 905 209Q858 168 821 104Z\" fill=\"#438052\"/><path d=\"M770 207Q727 263 700 282Q821 312 942 282Q895 245 873 207Q821 230 770 207Z\" fill=\"#367448\"/><path d=\"M745 280Q701 345 670 361Q821 398 968 361Q920 325 898 280Q821 309 745 280Z\" fill=\"#2d6540\"/><path d=\"M714 361Q678 421 650 439Q821 474 990 439Q951 414 926 361Q821 394 714 361Z\" fill=\"#25583a\"/><path d=\"M766 185Q825 229 880 201 M727 261Q820 321 916 275 M693 341Q820 413 948 355 M670 417Q821 479 970 425\" fill=\"none\" stroke=\"#d9ad57\" stroke-width=\"4\" stroke-dasharray=\"2 5\"/><circle cx=\"811.2693066590318\" cy=\"199.33122848827915\" r=\"7\" fill=\"#c7474b\" /><circle cx=\"879.8046167243551\" cy=\"310.7025457153574\" r=\"7\" fill=\"#e7bb60\" /><circle cx=\"845.8825688219396\" cy=\"250.87947346776699\" r=\"7\" fill=\"#e6dfce\" /><circle cx=\"849.8439976198747\" cy=\"246.7963749434782\" r=\"7\" fill=\"#7ca7a0\" /><circle cx=\"894.4781148623644\" cy=\"314.456367601853\" r=\"7\" fill=\"#c7474b\" /><circle cx=\"779.3826347824108\" cy=\"297.9689689809312\" r=\"7\" fill=\"#e7bb60\" /><circle cx=\"763.2236620293681\" cy=\"252.16181607319126\" r=\"7\" fill=\"#e6dfce\" /><circle cx=\"780.8442745935552\" cy=\"203.56690524079227\" r=\"7\" fill=\"#7ca7a0\" /><circle cx=\"855.0945998700377\" cy=\"216.05220180053834\" r=\"7\" fill=\"#c7474b\" /><circle cx=\"811.9077356643952\" cy=\"255.6053105395312\" r=\"7\" fill=\"#e7bb60\" /><circle cx=\"780.0938540991921\" cy=\"315.3764001887182\" r=\"7\" fill=\"#e6dfce\" /><circle cx=\"847.8149116973614\" cy=\"172.03181417055046\" r=\"7\" fill=\"#7ca7a0\" /><circle cx=\"826.7832148985005\" cy=\"293.7479720445108\" r=\"7\" fill=\"#c7474b\" /><circle cx=\"833.5212075464049\" cy=\"311.5182142758361\" r=\"7\" fill=\"#e7bb60\" /><circle cx=\"879.0497463887187\" cy=\"325.60216071345013\" r=\"7\" fill=\"#e6dfce\" /><circle cx=\"874.3569671473565\" cy=\"307.46984218362246\" r=\"7\" fill=\"#7ca7a0\" /><circle cx=\"779.5142963919897\" cy=\"245.8094575748823\" r=\"7\" fill=\"#c7474b\" /><circle cx=\"869.0325449770851\" cy=\"320.01981157577586\" r=\"7\" fill=\"#e7bb60\" /><circle cx=\"849.8635953621032\" cy=\"189.80037359278666\" r=\"7\" fill=\"#e6dfce\" /><circle cx=\"840.239358330324\" cy=\"365.9154377672428\" r=\"7\" fill=\"#7ca7a0\" /><circle cx=\"753.92382911239\" cy=\"396.24590012535725\" r=\"7\" fill=\"#c7474b\" /><circle cx=\"835.7422159623543\" cy=\"278.1394277201683\" r=\"7\" fill=\"#e7bb60\" /><circle cx=\"850.7575683293362\" cy=\"201.97205386914874\" r=\"7\" fill=\"#e6dfce\" /><circle cx=\"816.8711245364038\" cy=\"272.729204149325\" r=\"7\" fill=\"#7ca7a0\" /><circle cx=\"840.7073306038885\" cy=\"421.65241471568703\" r=\"7\" fill=\"#c7474b\" /><circle cx=\"818.1640243040181\" cy=\"363.2649512580898\" r=\"3\" fill=\"#e7bb60\" class=\"light\" style=\"animation-delay:-2.372850450395071s\"/><circle cx=\"837.9650921289443\" cy=\"297.28091477988335\" r=\"3\" fill=\"#e6dfce\" class=\"light\" style=\"animation-delay:-2.5516450924573677s\"/><circle cx=\"860.3882955947317\" cy=\"209.08442223634776\" r=\"3\" fill=\"#7ca7a0\" class=\"light\" style=\"animation-delay:-0.5460393114695509s\"/><circle cx=\"844.1058982926862\" cy=\"189.97252840547475\" r=\"3\" fill=\"#c7474b\" class=\"light\" style=\"animation-delay:-0.6169364324849734s\"/><circle cx=\"816.5866679421667\" cy=\"240.1381684537689\" r=\"3\" fill=\"#e7bb60\" class=\"light\" style=\"animation-delay:-0.20810169689734545s\"/><circle cx=\"752.6621505568922\" cy=\"391.59441157551225\" r=\"3\" fill=\"#e6dfce\" class=\"light\" style=\"animation-delay:-1.6619014743072453s\"/><circle cx=\"891.8165733362368\" cy=\"304.3969502320499\" r=\"3\" fill=\"#7ca7a0\" class=\"light\" style=\"animation-delay:-1.6034592593104855s\"/><circle cx=\"821.8842695772267\" cy=\"195.0131254340583\" r=\"3\" fill=\"#c7474b\" class=\"light\" style=\"animation-delay:-0.17268514548087732s\"/><circle cx=\"868.8628947039491\" cy=\"281.5328752442882\" r=\"3\" fill=\"#e7bb60\" class=\"light\" style=\"animation-delay:-0.9205612064900628s\"/><circle cx=\"802.6971901185904\" cy=\"242.04411059946014\" r=\"3\" fill=\"#e6dfce\" class=\"light\" style=\"animation-delay:-0.9120683772079965s\"/><circle cx=\"922.3410529291756\" cy=\"353.43405657374956\" r=\"3\" fill=\"#7ca7a0\" class=\"light\" style=\"animation-delay:-0.8575470558635643s\"/><circle cx=\"844.1020477555861\" cy=\"235.0808310718652\" r=\"3\" fill=\"#c7474b\" class=\"light\" style=\"animation-delay:-2.797947842533676s\"/><circle cx=\"840.6755158216738\" cy=\"174.6627359416628\" r=\"3\" fill=\"#e7bb60\" class=\"light\" style=\"animation-delay:-1.9374616723216427s\"/><circle cx=\"853.282840254431\" cy=\"246.11885936982878\" r=\"3\" fill=\"#e6dfce\" class=\"light\" style=\"animation-delay:-2.0274154385679473s\"/><circle cx=\"868.9279526835516\" cy=\"233.12938101502573\" r=\"3\" fill=\"#7ca7a0\" class=\"light\" style=\"animation-delay:-2.3936067583940956s\"/><circle cx=\"864.8466916458556\" cy=\"372.476302444691\" r=\"3\" fill=\"#c7474b\" class=\"light\" style=\"animation-delay:-1.2414723747603s\"/><circle cx=\"839.7845632277674\" cy=\"202.64789601212735\" r=\"3\" fill=\"#e7bb60\" class=\"light\" style=\"animation-delay:-1.5322843075414583s\"/><circle cx=\"856.7616205886919\" cy=\"262.37485502025805\" r=\"3\" fill=\"#e6dfce\" class=\"light\" style=\"animation-delay:-0.4889014030289377s\"/><circle cx=\"916.2993904054057\" cy=\"426.9861291497881\" r=\"3\" fill=\"#7ca7a0\" class=\"light\" style=\"animation-delay:-1.3147081962389444s\"/><circle cx=\"850.1337599500649\" cy=\"279.89111993456777\" r=\"3\" fill=\"#c7474b\" class=\"light\" style=\"animation-delay:-1.6008214534264158s\"/><circle cx=\"869.4043414623894\" cy=\"253.8781501696809\" r=\"3\" fill=\"#e7bb60\" class=\"light\" style=\"animation-delay:-2.2623396614856737s\"/><circle cx=\"852.5771919502719\" cy=\"265.93766875841544\" r=\"3\" fill=\"#e6dfce\" class=\"light\" style=\"animation-delay:-0.8605237211382593s\"/><circle cx=\"898.8496386656934\" cy=\"414.29267008057457\" r=\"3\" fill=\"#7ca7a0\" class=\"light\" style=\"animation-delay:-1.9232280412331355s\"/><circle cx=\"840.4331647904559\" cy=\"314.6091954687653\" r=\"3\" fill=\"#c7474b\" class=\"light\" style=\"animation-delay:-1.5025941773795495s\"/><circle cx=\"799.8139834136865\" cy=\"173.86329759790715\" r=\"3\" fill=\"#e7bb60\" class=\"light\" style=\"animation-delay:-2.614301048039599s\"/><circle cx=\"821.1819327748897\" cy=\"214.26477213588765\" r=\"3\" fill=\"#e6dfce\" class=\"light\" style=\"animation-delay:-2.4454316270749232s\"/><circle cx=\"802.0791856786325\" cy=\"197.62646859401207\" r=\"3\" fill=\"#7ca7a0\" class=\"light\" style=\"animation-delay:-1.1896328950252537s\"/><circle cx=\"802.8009810743072\" cy=\"355.80589090045817\" r=\"3\" fill=\"#c7474b\" class=\"light\" style=\"animation-delay:-1.9559292737189349s\"/><circle cx=\"903.6312971880403\" cy=\"368.45846648256224\" r=\"3\" fill=\"#e7bb60\" class=\"light\" style=\"animation-delay:-2.782867020360598s\"/><circle cx=\"821.5893737886336\" cy=\"310.39765605023024\" r=\"3\" fill=\"#e6dfce\" class=\"light\" style=\"animation-delay:-2.737416643527065s\"/><circle cx=\"948.4017878695872\" cy=\"408.9349520783569\" r=\"3\" fill=\"#7ca7a0\" class=\"light\" style=\"animation-delay:-1.450606629927925s\"/><circle cx=\"932.4703144734726\" cy=\"372.1972458796563\" r=\"3\" fill=\"#c7474b\" class=\"light\" style=\"animation-delay:-1.9468316929167284s\"/><circle cx=\"723.3350769151757\" cy=\"377.0232185451422\" r=\"3\" fill=\"#e7bb60\" class=\"light\" style=\"animation-delay:-2.630042942534221s\"/><circle cx=\"801.8760867802011\" cy=\"264.9699402507255\" r=\"3\" fill=\"#e6dfce\" class=\"light\" style=\"animation-delay:-1.6962882572302074s\"/><circle cx=\"860.5457929826979\" cy=\"210.64530201519153\" r=\"3\" fill=\"#7ca7a0\" class=\"light\" style=\"animation-delay:-0.42363888650370707s\"/><circle cx=\"840.8427962979003\" cy=\"262.0576163227938\" r=\"3\" fill=\"#c7474b\" class=\"light\" style=\"animation-delay:-1.110879038977846s\"/><circle cx=\"746.4437643670838\" cy=\"301.38738222484824\" r=\"3\" fill=\"#e7bb60\" class=\"light\" style=\"animation-delay:-1.6915717477405314s\"/><circle cx=\"903.8068268702743\" cy=\"363.42884430122973\" r=\"3\" fill=\"#e6dfce\" class=\"light\" style=\"animation-delay:-1.9559105736929507s\"/><circle cx=\"743.4988315443636\" cy=\"340.69606507229435\" r=\"3\" fill=\"#7ca7a0\" class=\"light\" style=\"animation-delay:-1.1843383122162607s\"/><circle cx=\"845.1329361663757\" cy=\"180.3711853178084\" r=\"3\" fill=\"#c7474b\" class=\"light\" style=\"animation-delay:-2.7744120800748524s\"/><circle cx=\"840.5949628990951\" cy=\"213.03830059386712\" r=\"3\" fill=\"#e7bb60\" class=\"light\" style=\"animation-delay:-1.2655410432561958s\"/><circle cx=\"804.2681414431202\" cy=\"425.4344039412376\" r=\"3\" fill=\"#e6dfce\" class=\"light\" style=\"animation-delay:-2.2241621879973272s\"/><path d=\"M821 65L832 87L856 91L839 108L843 132L821 120L799 132L803 108L786 91L810 87Z\" fill=\"#ffdb7b\"/><rect x=\"674\" y=\"444\" width=\"65\" height=\"47\" rx=\"3\" fill=\"#b83e47\"/><path d=\"M706.5 444v47 M674 461h65\" stroke=\"#e9c776\" stroke-width=\"8\"/><path d=\"M706.5 444q-24 -25 -25 -9q0 11 25 9q24 -25 25 -9q0 11 -25 9\" fill=\"none\" stroke=\"#e9c776\" stroke-width=\"4\"/><rect x=\"748\" y=\"462\" width=\"77\" height=\"47\" rx=\"3\" fill=\"#c6a65e\"/><path d=\"M786.5 462v47 M748 479h77\" stroke=\"#a93c42\" stroke-width=\"8\"/><path d=\"M786.5 462q-24 -25 -25 -9q0 11 25 9q24 -25 25 -9q0 11 -25 9\" fill=\"none\" stroke=\"#a93c42\" stroke-width=\"4\"/><rect x=\"842\" y=\"447\" width=\"60\" height=\"54\" rx=\"3\" fill=\"#a73e44\"/><path d=\"M872 447v54 M842 464h60\" stroke=\"#e9d8aa\" stroke-width=\"8\"/><path d=\"M872 447q-24 -25 -25 -9q0 11 25 9q24 -25 25 -9q0 11 -25 9\" fill=\"none\" stroke=\"#e9d8aa\" stroke-width=\"4\"/><rect x=\"912\" y=\"466\" width=\"57\" height=\"38\" rx=\"3\" fill=\"#47745c\"/><path d=\"M940.5 466v38 M912 483h57\" stroke=\"#e4c375\" stroke-width=\"8\"/><path d=\"M940.5 466q-24 -25 -25 -9q0 11 25 9q24 -25 25 -9q0 11 -25 9\" fill=\"none\" stroke=\"#e4c375\" stroke-width=\"4\"/><rect x=\"700\" y=\"484\" width=\"49\" height=\"30\" rx=\"3\" fill=\"#d1b56f\"/><path d=\"M724.5 484v30 M700 501h49\" stroke=\"#a94046\" stroke-width=\"8\"/><path d=\"M724.5 484q-24 -25 -25 -9q0 11 25 9q24 -25 25 -9q0 11 -25 9\" fill=\"none\" stroke=\"#a94046\" stroke-width=\"4\"/><path d=\"M100 410L92 476H107L124 410 M244 410L257 476H272L260 410\" fill=\"#765139\"/><rect x=\"85\" y=\"398\" width=\"190\" height=\"18\" rx=\"6\" fill=\"url(#wood)\"/><rect x=\"100\" y=\"416\" width=\"160\" height=\"24\" rx=\"3\" fill=\"#9b6e49\"/><circle cx=\"180\" cy=\"428\" r=\"4\" fill=\"#e0b46b\"/><ellipse cx=\"135\" cy=\"396\" rx=\"25\" ry=\"4\" fill=\"#ddc5a1\"/><rect x=\"117\" y=\"366\" width=\"35\" height=\"30\" rx=\"6\" fill=\"#b74446\"/><path d=\"M152 372Q174 368 168 385Q164 391 152 388\" fill=\"none\" stroke=\"#b74446\" stroke-width=\"6\"/><ellipse cx=\"134.5\" cy=\"367\" rx=\"17\" ry=\"4\" fill=\"#603b2c\"/><path d=\"M129 360Q117 349 133 338 M140 357Q152 345 140 332\" stroke=\"#fff\" stroke-opacity=\".35\" stroke-width=\"3\" fill=\"none\"/><ellipse cx=\"216\" cy=\"395\" rx=\"34\" ry=\"6\" fill=\"#e6d2b2\"/><ellipse cx=\"205\" cy=\"389\" rx=\"13\" ry=\"7\" fill=\"#c18b51\"/><ellipse cx=\"227\" cy=\"390\" rx=\"13\" ry=\"7\" fill=\"#c18b51\"/><ellipse cx=\"500\" cy=\"519\" rx=\"218\" ry=\"34\" fill=\"#873b3e\"/><ellipse cx=\"500\" cy=\"519\" rx=\"204\" ry=\"27\" fill=\"none\" stroke=\"#d3aa6a\" stroke-width=\"3\"/><ellipse cx=\"0\" cy=\"12\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"0\" cy=\"17\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.4938936710794892s\"/><ellipse cx=\"7.8\" cy=\"15.033685291959198\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"15.6\" cy=\"18.038247877931976\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"23.4\" cy=\"20.984844623450492\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"23.4\" cy=\"25.984844623450492\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-0.8709298329758131s\"/><ellipse cx=\"31.2\" cy=\"23.845188853259497\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"39\" cy=\"26.591821897125307\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"46.8\" cy=\"29.198376686980215\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"46.8\" cy=\"34.19837668698021\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-0.7177028244909378s\"/><ellipse cx=\"54.6\" cy=\"31.6398308749282\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"62.4\" cy=\"33.89274704223523\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"70.2\" cy=\"35.93549769335112\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"70.2\" cy=\"40.93549769335112\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-2.431371219191407s\"/><ellipse cx=\"78\" cy=\"37.74847287507019\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"85.8\" cy=\"39.314268427732976\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"93.6\" cy=\"40.61785306129896\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"93.6\" cy=\"45.61785306129896\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.0560809499845285s\"/><ellipse cx=\"101.39999999999999\" cy=\"41.646712652397355\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"109.2\" cy=\"42.390970377136014\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"117\" cy=\"42.843481526420305\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"117\" cy=\"47.843481526420305\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.5525263899716206s\"/><ellipse cx=\"124.8\" cy=\"42.99990209357588\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"132.6\" cy=\"42.85873047584928\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"140.4\" cy=\"42.42132188946138\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"140.4\" cy=\"47.42132188946138\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-2.311036253027169s\"/><ellipse cx=\"148.2\" cy=\"41.69187535983221\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"156\" cy=\"40.677393411868195\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"163.79999999999998\" cy=\"39.3876148472761\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"163.79999999999998\" cy=\"44.3876148472761\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-0.5863046276319328s\"/><ellipse cx=\"171.6\" cy=\"37.834921254226494\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"179.4\" cy=\"36.03421814685339\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"187.2\" cy=\"34.00279187562426\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"187.2\" cy=\"39.00279187562426\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-2.0218766098943894s\"/><ellipse cx=\"195\" cy=\"31.760143682209385\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"202.79999999999998\" cy=\"29.32780249188686\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"210.6\" cy=\"26.729118240634598\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"210.6\" cy=\"31.729118240634598\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-0.6801824950055138s\"/><ellipse cx=\"218.4\" cy=\"23.989037720923598\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"226.2\" cy=\"21.133865098042897\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"234\" cy=\"18.19100939594662\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"234\" cy=\"23.19100939594662\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.8271935576699645s\"/><ellipse cx=\"241.79999999999998\" cy=\"15.18872137670289\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"249.6\" cy=\"12.155822339443395\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"257.4\" cy=\"14.878572557716193\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"257.4\" cy=\"19.878572557716193\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.6421237590918891s\"/><ellipse cx=\"265.2\" cy=\"17.885333796736905\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"273\" cy=\"20.83559713656926\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"280.8\" cy=\"23.70104070346578\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"280.8\" cy=\"28.70104070346578\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-2.174019057384701s\"/><ellipse cx=\"288.59999999999997\" cy=\"26.45415687468765\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"296.4\" cy=\"29.06851634558244\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"304.2\" cy=\"31.519021845047057\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"304.2\" cy=\"36.51902184504706\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.7382974646698206s\"/><ellipse cx=\"312\" cy=\"33.78214906376432\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"319.8\" cy=\"35.83617248235514\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"327.59999999999997\" cy=\"37.66137393154616\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"327.59999999999997\" cy=\"42.66137393154616\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.5654887056748796s\"/><ellipse cx=\"335.4\" cy=\"39.240231882221764\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"343.2\" cy=\"40.557589648217515\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"351\" cy=\"41.60080088714594\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"351\" cy=\"46.60080088714594\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.1686762777011266s\"/><ellipse cx=\"358.8\" cy=\"42.35985100247862\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"366.59999999999997\" cy=\"42.827453281451945\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"374.4\" cy=\"42.99911884589348\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"374.4\" cy=\"47.99911884589348\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-0.9421993228337724s\"/><ellipse cx=\"382.2\" cy=\"42.87319974445687\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"390\" cy=\"42.450904772589354\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"397.8\" cy=\"41.736287868363476\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"397.8\" cy=\"46.736287868363476\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.5440188672132877s\"/><ellipse cx=\"405.59999999999997\" cy=\"40.736209195570765\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"413.4\" cy=\"39.460269287670684\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"421.2\" cy=\"37.92071688479875\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"421.2\" cy=\"42.92071688479875\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-0.3251012537279638s\"/><ellipse cx=\"429\" cy=\"36.13233134857772\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"436.8\" cy=\"34.11228078352386\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"444.59999999999997\" cy=\"31.87995722705108\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"444.59999999999997\" cy=\"36.87995722705108\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-0.9767714058872179s\"/><ellipse cx=\"452.4\" cy=\"29.456790490212622\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"460.2\" cy=\"26.86604243626772\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"468\" cy=\"24.132583671953288\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"468\" cy=\"29.132583671953288\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-0.5970187464715069s\"/><ellipse cx=\"475.8\" cy=\"21.282654795175148\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"483.59999999999997\" cy=\"18.34361449108785\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"491.4\" cy=\"15.343676894784775\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"491.4\" cy=\"20.343676894784775\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-2.0940719466163182s\"/><ellipse cx=\"499.2\" cy=\"12.311640741858668\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"507\" cy=\"14.723387093073038\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"514.8\" cy=\"17.73227101590908\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"514.8\" cy=\"22.73227101590908\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-2.0672067804575s\"/><ellipse cx=\"522.6\" cy=\"20.686126408306208\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"530.4\" cy=\"23.556596913608885\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"538.1999999999999\" cy=\"26.31612665158455\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"538.1999999999999\" cy=\"31.31612665158455\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-0.5443591491991464s\"/><ellipse cx=\"546\" cy=\"28.938224748762345\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"553.8\" cy=\"31.39771964494308\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"561.6\" cy=\"33.67100073459487\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"561.6\" cy=\"38.67100073459487\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-2.044220590053229s\"/><ellipse cx=\"569.4\" cy=\"35.736245023429525\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"577.1999999999999\" cy=\"37.573626624307984\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"585\" cy=\"39.16550708135977\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"585\" cy=\"44.16550708135977\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.2154570246187304s\"/><ellipse cx=\"592.8\" cy=\"40.496604695247356\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"600.6\" cy=\"41.554141224090756\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"608.4\" cy=\"42.3279645517555\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"608.4\" cy=\"47.3279645517555\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.1862127670022717s\"/><ellipse cx=\"616.1999999999999\" cy=\"42.81064614591598\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"624\" cy=\"42.9975523703183\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"631.8\" cy=\"42.88688896666059\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"631.8\" cy=\"47.88688896666059\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.6779750071829067s\"/><ellipse cx=\"639.6\" cy=\"42.47971827907483\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"647.4\" cy=\"41.77994905585877\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"655.1999999999999\" cy=\"40.794298926359176\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"655.1999999999999\" cy=\"45.794298926359176\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.7259457231154411s\"/><ellipse cx=\"663\" cy=\"39.53222991321988\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"670.8\" cy=\"38.00585759906305\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"678.6\" cy=\"36.22983481958283\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"678.6\" cy=\"41.22983481958283\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-0.9697684012212644s\"/><ellipse cx=\"686.4\" cy=\"34.221210999572634\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"694.1999999999999\" cy=\"31.999268482228196\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"702\" cy=\"29.58533742292945\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"702\" cy=\"34.58533742292945\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-2.897519325789772s\"/><ellipse cx=\"709.8\" cy=\"27.002591024479585\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"717.6\" cy=\"24.2758230794973\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"725.4\" cy=\"21.43120995550685\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"725.4\" cy=\"26.43120995550685\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-2.6073085486922922s\"/><ellipse cx=\"733.1999999999999\" cy=\"18.496059307614885\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"741\" cy=\"15.498547931077924\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"748.8\" cy=\"12.467451270317175\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"748.8\" cy=\"17.467451270317177\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-0.034777871349257354s\"/><ellipse cx=\"756.6\" cy=\"14.568132818966468\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"764.4\" cy=\"17.579063402753274\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"772.1999999999999\" cy=\"20.536436215208745\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"772.1999999999999\" cy=\"25.536436215208745\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-2.511683766968401s\"/><ellipse cx=\"780\" cy=\"23.411861133225017\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"787.8\" cy=\"26.17773471530615\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"795.6\" cy=\"28.807505188484853\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"795.6\" cy=\"33.80750518848485\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-0.869071437916286s\"/><ellipse cx=\"803.4\" cy=\"31.275927339453947\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"811.1999999999999\" cy=\"33.55930486301544\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"819\" cy=\"35.63571784135489\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"819\" cy=\"40.63571784135489\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-2.4836570590192717s\"/><ellipse cx=\"826.8\" cy=\"37.48523317039092\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"834.6\" cy=\"39.09009591315382\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"842.4\" cy=\"40.43489974324247\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"842.4\" cy=\"45.43489974324247\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-0.8241909369007643s\"/><ellipse cx=\"850.1999999999999\" cy=\"41.50673484214113\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"858\" cy=\"42.295311830614\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"865.8\" cy=\"42.79306054446377\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"865.8\" cy=\"47.79306054446377\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.1770764911440557s\"/><ellipse cx=\"873.6\" cy=\"42.99520270642914\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"881.4\" cy=\"42.89979779658672\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"889.1999999999999\" cy=\"42.5077616809119\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"889.1999999999999\" cy=\"47.5077616809119\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.1245866581446429s\"/><ellipse cx=\"897\" cy=\"41.82285781916866\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"904.8\" cy=\"40.851661136530495\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"912.6\" cy=\"39.60349490575689\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"912.6\" cy=\"44.60349490575689\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-0.9279634370133111s\"/><ellipse cx=\"920.4\" cy=\"38.090341245842666\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"928.1999999999999\" cy=\"36.32672609633293\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"936\" cy=\"34.32957977152512\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"936\" cy=\"39.32957977152512\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-2.281485882718808s\"/><ellipse cx=\"943.8\" cy=\"32.11807443320656\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"951.6\" cy=\"29.71344004215331\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"959.4\" cy=\"27.138760555215228\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"959.4\" cy=\"32.13876055521523\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.9332308550054353s\"/><ellipse cx=\"967.1999999999999\" cy=\"24.418752324449635\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"975\" cy=\"21.579526825623372\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"982.8\" cy=\"18.648339993836508\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><circle class=\"light\" cx=\"982.8\" cy=\"23.648339993836508\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-1.8109800763479342s\"/><ellipse cx=\"990.6\" cy=\"15.653330572590017\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><ellipse cx=\"998.4\" cy=\"12.623249988089203\" rx=\"12\" ry=\"5\" fill=\"#4b8050\"/><ellipse cx=\"1006.1999999999999\" cy=\"14.412813658071746\" rx=\"12\" ry=\"5\" fill=\"#28583b\"/><circle class=\"light\" cx=\"1006.1999999999999\" cy=\"19.412813658071748\" r=\"4\" fill=\"#ffce6e\" style=\"animation-delay:-2.1421431797287163s\"/></svg>"; }
const css = `
:root.mod-christmas.mod-christmas {
    background: #203a30 !important;
    --bg-neutral-none:#fff8ec !important;
    --bg-neutral-weakest:#f7efdf !important;
    --bg-neutral-weak:#eee3cf !important;
    --bg-neutral-moderate:#e8d9bf !important;
    --bg-neutral-strong:#d9c7a9 !important;
    --bg-neutral-strongest:#c8b494 !important;
    --bg-neutral-max:#b8a080 !important;
    --bg-elevated-none:#e5ebf1 !important;
    --bg-elevated-weakest:#f2e8d6 !important;
    --bg-elevated-weak:#d1dce7 !important;
    --bg-elevated-strong:#d4e8f7 !important;
    --border-neutral-normal:#b3cde1 !important;
    --border-neutral-weak:#c8deee !important;
    --border-neutral-strong:#9abbd4 !important;
    --bg-primary-weakest:#dcefff !important;
    --bg-primary-weak:#c8e5fa !important;
    --action-primary-normal:#386a45 !important;
    --action-primary-strong:#28543a !important;
    --bg-accent-normal:#70b7e7 !important;
    --bg-accent-strong:#438fc5 !important;
    --text-strong:#18384e !important;
    --text-moderate:#36566d !important;
    --text-weak:#526e83 !important;
    --text-weakest:#607c91 !important;
    --fg-on-neutral-weak:#36566d !important;
    --fg-on-neutral-moderate:#36566d !important;
    --fg-on-neutral-strong:#29495f !important;
    --fg-on-neutral-strongest:#18384e !important;
    --fg-on-primary-weak:#28543a !important;
    --disabled-bg:#dce8f1 !important;
    --disabled-fg:#607c91 !important;
    --disabled-border:#b3cde1 !important;
    --bg-warning-weakest:#dce3ff !important;
    --bg-warning-weak:#c1cffb !important;
    --bg-warning-normal:#718bdb !important;
    --fg-on-warning-weakest:#293e83 !important;
    --fg-on-warning-weak:#293e83 !important;
    --fg-on-warning-normal:#142452 !important;
    --bg-positive-weak:#dcefe4 !important;
    --fg-on-positive-weak:#285d40 !important;
    --bg-negative-weak:#f6d5e3 !important;
    --fg-on-negative-weak:#922e58 !important;
    --bg-negative-weakest:#fbe5ee !important;
    --fg-on-negative-weakest:#922e58 !important;
    --border-warning-normal:#718bdb !important;
    --border-negative-normal:#c45b85 !important;
    --action-neutral-weak:#dce7f0 !important;
    --action-neutral-normal:#c8d9e8 !important;
    --action-neutral-strong:#afc7dc !important;
    --action-neutral-weak-hover:#d0e0ee !important;
    --action-neutral-normal-hover:#b9d0e3 !important;
    --bg-neutral-hover:#e8dcc6 !important;
    --bg-elevated-hover:#e8dcc6 !important;
    --fg-on-neutral-hover:#18384e !important;
    color-scheme:light;
    --fg-on-neutral-none:#18384e !important;
    --fg-on-neutral-weakest:#23465f !important;
    --fg-on-primary-weakest:#28543a !important;
    --mod-transparent:#f5ebd9 !important;
    --mod-ui-transparent:#fff8ec !important;
    --mod-semi-transparant:#f5ebd9 !important;
    --mod-uiblur:0px !important;
}
:root.mod-christmas :is(.selector-option, sl-account-modal-tab, hmy-tab, [role="menuitem"], [role="option"], .dropdown-option):hover:not([aria-disabled="true"]) {
    background-color:#e8dcc6 !important;
    color:#18384e !important;
}
:root.mod-christmas :is(.selector-option, sl-account-modal-tab, hmy-tab, [role="menuitem"], [role="option"], .dropdown-option):hover :is(span,label,i) {
    color:#18384e !important;
}
:root.mod-christmas button:is(.quaternary,.tertiary,.action-neutral-normal):hover:not(:disabled) {
    background-color:#e8dcc6 !important;
    color:#18384e !important;
}
:root.mod-christmas body { background:transparent !important; }
:root.mod-christmas #mod-background, :root.mod-christmas #mod-backgroundslide { display:none !important; }
#mod-christmas-room { position:fixed; inset:0; z-index:-1; pointer-events:none; overflow:hidden; background:#203a30; } #mod-christmas-room svg { width:100%;height:100%; }

@keyframes mod-christmas-fall { from { transform:translate3d(0,-4vh,0); } to { transform:translate3d(45px,108vh,0); } }
:root.mod-christmas sl-header, :root.mod-christmas #mod-top-menu { background-color:#f2e8d6 !important; }
:root.mod-christmas sl-home, :root.mod-christmas sl-start, :root.mod-christmas sl-main-content { background-color:transparent !important; }
:root.mod-christmas .nieuw-bericht-form, :root.mod-christmas .berichten-lijst, :root.mod-christmas #mod-app-page .mod-app-tile, :root.mod-christmas sl-account-modal { background-color:var(--bg-neutral-none) !important; }
.mod-christmas-options > .container[role="radio"] { display:inline-flex !important; flex-direction:column; align-items:center; vertical-align:top; width:20% !important; max-width:20% !important; min-width:0 !important; box-sizing:border-box; padding:12px 8px !important; margin:0 !important; }
.mod-christmas-options > .container[role="radio"] img { width:100% !important; max-width:100% !important; height:auto !important; aspect-ratio:280/208; object-fit:contain; }
.mod-christmas-options > .container[role="radio"] input[type="radio"] { width:20px !important; height:20px !important; aspect-ratio:1; flex-shrink:0; }
.mod-christmas-options > :not(.container[role="radio"]) { grid-column:1/-1; }
#mod-christmas-option { cursor:pointer; position:relative; overflow:hidden; }
#mod-christmas-option .mod-christmas-ribbon {
    position:absolute; top:25px; right:-32px; width:120px;
    transform:rotate(45deg); background:#386a45; color:#fff;
    font-size:11px; font-weight:600; line-height:20px;
    text-align:center; pointer-events:none; z-index:1;
}
#mod-christmas-option img { width:100%; }
.mod-christmas-selected > .container[role="radio"]:not(#mod-christmas-option) input[type="radio"] { appearance:none !important; border:2px solid #a4b4c2 !important; border-radius:50% !important; background:transparent !important; box-shadow:none !important; }
.mod-christmas-selected > .container[role="radio"]:not(#mod-christmas-option) input[type="radio"]::before, .mod-christmas-selected > .container[role="radio"]:not(#mod-christmas-option) input[type="radio"]::after { display:none !important; }
#mod-christmas-option[aria-checked="true"] input { appearance:none !important; border:2px solid #386a45 !important; border-radius:50%; background:#386a45 !important; box-shadow:inset 0 0 0 3px #fff !important; }
@media(max-width:600px) { .mod-christmas-options > .container[role="radio"] { width:50% !important; max-width:50% !important; } }
@media(prefers-reduced-motion:reduce) { #mod-christmas-snow span { animation:none; top:var(--snow-top); } }
:root.mod-christmas sl-header, :root.mod-christmas #mod-top-menu {
    background-color:#234b36 !important;
    --text-strong:#fff8ec !important;
    --text-moderate:#f5e6ce !important;
    --text-weak:#e9d6b6 !important;
    --fg-on-neutral-none:#fff8ec !important;
    --fg-on-neutral-weak:#f5e6ce !important;
    color:#fff8ec !important;
}
:root.mod-christmas :is(sl-header,#mod-top-menu) :is(sl-tab-item, .menu-avatar, #mod-simple-apps-launcher) {
    color:#fff4df !important;
}
:root.mod-christmas :is(sl-header,#mod-top-menu) :is(sl-tab-item, .menu-avatar, #mod-simple-apps-launcher) :is(span,i,svg,label) {
    color:inherit !important;
}
:root.mod-christmas :is(sl-header,#mod-top-menu) :is(sl-tab-item, .menu-avatar, #mod-simple-apps-launcher):hover {
    background-color:#376448 !important;
    color:#fff !important;
}
:root.mod-christmas :is(sl-header,#mod-top-menu) :is(sl-tab-item.active, sl-tab-item[aria-selected="true"], #mod-simple-apps-launcher.active) {
    color:#fff4df !important;
    border-bottom-color:#e8bd70 !important;
}
:root.mod-christmas .selector-option {
    color:#29475e !important;
    --text-strong:#29475e !important;
    --text-moderate:#36566d !important;
    --text-weak:#526e83 !important;
    --fg-on-neutral-none:#29475e !important;
}
:root.mod-christmas .selector-option :is(span,label,i,svg,a) {
    color:inherit !important;
}
:root.mod-christmas .selector-option:hover {
    background-color:#c6dbea !important;
    color:#173b58 !important;
}
:root.mod-christmas.mod-christmas {
    --text-strong:#202a23 !important;
    --text-moderate:#18232c !important;
    --text-weak:#26333e !important;
    --text-weakest:#35434f !important;
    --fg-on-neutral-none:#202a23 !important;
    --fg-on-neutral-weakest:#202a23 !important;
    --fg-on-neutral-weak:#18232c !important;
    --fg-on-neutral-moderate:#18232c !important;
    --fg-on-neutral-strong:#202a23 !important;
    --fg-on-neutral-strongest:#202a23 !important;
    color:#202a23;
}
:root.mod-christmas :is(sl-main-content,sl-home,sl-account-modal) {
    color:#202a23;
}
:root.mod-christmas .selector-option {
    color:#202a23 !important;
    --text-strong:#202a23 !important;
    --text-moderate:#202a23 !important;
    --text-weak:#18232c !important;
    --fg-on-neutral-none:#202a23 !important;
}
:root.mod-christmas .selector-option :is(span,label,a,i,svg) {
    color:#202a23 !important;
}
:root.mod-christmas .selector-option:not(#mod-ce-ideas-menu) i svg {
    fill:currentColor !important;
}
:root.mod-christmas .selector-option:not(#mod-ce-ideas-menu) i svg [fill]:not([fill="none"]) {
    fill:#202a23 !important;
}
:root.mod-christmas .selector-option:not(#mod-ce-ideas-menu) i svg [stroke]:not([stroke="none"]) {
    stroke:#202a23 !important;
}
:root.mod-christmas :is(sl-header,#mod-top-menu) :is(sl-tab-item.active, sl-tab-item[aria-selected="true"], #mod-simple-apps-launcher.active) :is(span,i,svg,label) {
    color:#fff4df !important;
}
:root.mod-christmas .tabs hmy-tab, :root.mod-christmas .tabs hmy-tab :is(.container,.tab-naam,span,label,i) {
    color:#202a23 !important;
}
:root.mod-christmas #mod-ce-ideas-dialog {
    --mod-ce-ideas-text:#202a23 !important;
    --mod-ce-ideas-info-bg:#f2e8d6 !important;
    --mod-ce-ideas-info-fg:#202a23 !important;
    --mod-ce-ideas-cancel-bg:#edf4fa !important;
    color:#202a23 !important;
}
:root.mod-christmas #mod-ce-ideas-dialog :is(.titel,.omschrijving,.waarschuwing,.waarschuwing span,button) {
    color:#202a23 !important;
}
:root.mod-christmas #mod-ce-ideas-menu i svg { color:#0099ff !important; }

.mod-winter-options > .container[role="radio"] {width:20% !important;max-width:20% !important;} @media(max-width:600px){.mod-winter-options > .container[role="radio"]{width:50% !important;max-width:50% !important;}} #mod-christmas-room .flame{transform-box:fill-box;transform-origin:bottom center;animation:christmas-fire .8s ease-in-out infinite alternate} #mod-christmas-room .light{animation:christmas-light 2.8s ease-in-out infinite alternate} #mod-christmas-room .snow{animation:christmas-snow linear infinite} #mod-christmas-room .ember{animation:christmas-ember 2.8s linear infinite} @keyframes christmas-fire{from{transform:scale(.93,1.04) skewX(-4deg)}to{transform:scale(1.04,.88) skewX(5deg)}} @keyframes christmas-light{from{opacity:.35}to{opacity:1}} @keyframes christmas-snow{from{transform:translateY(-250px)}to{transform:translate(20px,270px)}} @keyframes christmas-ember{0%{opacity:0}25%{opacity:1}100%{transform:translate(10px,-100px);opacity:0}} @media(prefers-reduced-motion:reduce){#mod-christmas-room *{animation:none!important}}
/* Keep the room visible around readable content surfaces. */
#mod-christmas-room svg { display:block; width:100%; height:100%; transform:none; }
:root.mod-christmas :is(sl-main-content,sl-home,sl-start) {
    background-color:rgba(255,248,236,.91) !important;
    color:#202a23 !important;
    border-radius:10px;
}
:root.mod-christmas :is(sl-rooster-weken,sl-cijfer-overzicht,sl-laatsteresultaten,sl-registratie-overzicht,sl-vakresultaten,sl-studiemateriaal,sl-account-modal,.nieuw-bericht-form,.berichten-lijst,#mod-app-page) {
    background-color:#fff8ec !important;
    color:#202a23 !important;
    border-radius:8px;
}
:root.mod-christmas :is(sl-main-content,sl-home,sl-start) :is(h1,h2,h3,h4) { color:#202a23 !important; }
:root.mod-christmas :is(.selector-option,.dropdown-option,[role="menuitem"],[role="listbox"]) { background-color:#fff8ec !important; color:#202a23 !important; }
:root.mod-christmas :is(.selector-option,.dropdown-option,[role="menuitem"]):hover { background-color:#e8dcc6 !important; }
:root.mod-christmas :is(sl-header,#mod-top-menu) { --fg-on-neutral-weakest:#fff8ec !important; --fg-on-neutral-moderate:#fff8ec !important; --fg-on-neutral-strong:#fff8ec !important; }
:root.mod-christmas :is(sl-header,#mod-top-menu) :is(sl-tab-item,#mod-simple-apps-launcher) { color:#fff8ec !important; }
:root.mod-christmas.mod-christmas { --mod-transparent:#f5ebd9 !important; --mod-ui-transparent:#fff8ec !important; --mod-semi-transparant:#f5ebd9 !important; --border-neutral-normal:#c8b494 !important; --border-neutral-weak:#ded0b8 !important; --border-neutral-strong:#aa9474 !important; }

:root.mod-christmas.mod-christmas {
    --bg-elevated-none:#fff8ec !important;
    --bg-elevated-weakest:#f7efdf !important;
    --bg-elevated-weak:#eee3cf !important;
    --bg-elevated-strong:#e8d9bf !important;
    --action-neutral-weak:#f7efdf !important;
    --action-neutral-normal:#eee3cf !important;
    --action-neutral-strong:#d9c7a9 !important;
    --action-neutral-weak-hover:#eee3cf !important;
    --action-neutral-normal-hover:#e8d9bf !important;
    --bg-accent-normal:#d9b46c !important;
    --bg-accent-strong:#a87932 !important;
}
:root.mod-christmas :is(sl-main-content,sl-home,sl-start) { background-color:transparent !important; }
:root.mod-christmas :is(sl-home,sl-start) :is(h1,h2,h3,h4) {
    color:#fff8ec !important;
    text-shadow:0 1px 4px #14271f,0 0 8px #14271f;
}
:root.mod-christmas :is(sl-home,sl-start) :is(hmy-card,sl-laatsteresultaten,sl-volgende-les,sl-nieuws-item) :is(h1,h2,h3,h4) {color:#202a23 !important;text-shadow:none;}
:root.mod-christmas :is(sl-home,sl-start) :is(.datum,.maand,.begroeting,.nieuws-maand,.date,.month) {color:#fff8ec !important;text-shadow:0 1px 4px #14271f;}
:root.mod-christmas :is(sl-header,#mod-top-menu) :is(.selector-options,.selector-dropdown,.dropdown-menu,[role="menu"],[role="listbox"]) {
    background:#f7efdf !important;
    border-color:#c8b494 !important;
    color:#202a23 !important;
}
:root.mod-christmas .selector-option {background:transparent !important;border-color:#ded0b8 !important;}
:root.mod-christmas .selector-option:hover {background:#e8dcc6 !important;}
:root.mod-christmas :is(sl-header,#mod-top-menu) sl-tab-item :is(svg,i) {color:inherit !important;}
:root.mod-christmas :is(sl-header,#mod-top-menu) sl-tab-item svg [fill]:not([fill="none"]) {fill:currentColor !important;}
:root.mod-christmas :is(sl-header,#mod-top-menu) sl-tab-item svg [stroke]:not([stroke="none"]) {stroke:currentColor !important;}
:root.mod-christmas :is(.tabs,hmy-switch-group,sl-scrollable-title) {background:#fff8ec !important;color:#202a23 !important;border-radius:8px;}
:root.mod-christmas :is(.tabs,hmy-switch-group,sl-scrollable-title) :is(button,hmy-tab,span,label,i) {color:#28543a !important;}
:root.mod-christmas sl-rooster-weken {background:rgba(255,248,236,.78) !important;}
:root.mod-christmas sl-rooster-item {background-color:var(--bg-neutral-none);color:#202a23;}
:root.mod-christmas sl-rooster-weken :is(h1,h2,h3,h4,button,label) {color:#202a23;}

:root.mod-christmas sl-rooster-weken,
:root.mod-christmas sl-rooster-week,
:root.mod-christmas sl-rooster-dag {
    background-color:transparent !important;
    border-radius:0;
}
:root.mod-christmas sl-rooster-dag .uur {
    background-color:rgba(255,248,236,.76) !important;
    border-color:#b7a78b !important;
}
:root.mod-christmas sl-rooster-dag.weekend .uur {background-color:rgba(255,248,236,.55) !important;}
:root.mod-christmas :is(sl-rooster-week-header,sl-rooster-tijden) {
    background-color:#f7efdf !important;
    color:#202a23 !important;
}
:root.mod-christmas sl-rooster-week-header :is(h1,h2,h3,h4,p,span,label),
:root.mod-christmas sl-rooster-tijden :is(span,.tijd) {
    color:#202a23 !important;
    text-shadow:none !important;
}
:root.mod-christmas sl-rooster-item {
    background-color:#fff8ec;
    color:#202a23;
    border-radius:5px;
    box-shadow:0 1px 4px #26382b40;
}
:root.mod-christmas :is(sl-cijfers,sl-cijfer-overzicht,sl-laatsteresultaten,sl-vakresultaten) {
    background-color:transparent !important;
}
:root.mod-christmas sl-cijfers :is(sl-resultaat-item,sl-vakgemiddelde-item) {
    background-color:#fff8ec !important;
    border-radius:6px;
}
:root.mod-christmas sl-cijfers :is(.tabs,hmy-switch-group,sl-scrollable-title) {
    background-color:#f7efdf !important;
    color:#202a23 !important;
}
:root.mod-christmas sl-cijfers :is(button,hmy-button) svg {color:#28543a;}
:root.mod-christmas sl-cijfers :is(button,hmy-button) svg [stroke]:not([stroke="none"]) {stroke:currentColor;}
:root.mod-christmas :is(sl-bericht-detail,sl-bericht-nieuw,.berichten-lijst,.nieuw-bericht-form) {
    background-color:#fff8ec !important;
    color:#202a23 !important;
    --text-strong:#202a23 !important;
    --text-moderate:#34443a !important;
    --text-weak:#526052 !important;
    --fg-on-neutral-none:#202a23 !important;
    --fg-on-neutral-weak:#34443a !important;
}
:root.mod-christmas :is(sl-bericht-detail .header,sl-bericht-nieuw > .titel) {
    background-color:#f7efdf !important;
    color:#202a23 !important;
    text-shadow:none !important;
}
:root.mod-christmas :is(sl-bericht-detail,sl-bericht-nieuw,.berichten-lijst) :is(h1,h2,h3,h4) {color:#202a23 !important;text-shadow:none !important;}
:root.mod-christmas :is(sl-bericht-nieuw,.berichten-lijst) :is(input,textarea) {background-color:#fffdf7 !important;color:#202a23 !important;}

:root.mod-christmas sl-rooster-item {
    background-color:#e6efdf;
    border-radius:5px;
}
:root.mod-christmas sl-studiewijzer-week:has(.datum.vandaag) {
    background:rgba(245,235,217,.38) !important;
}

:root.mod-christmas sl-rooster-item:has(hmy-pill[color="warning"], hmy-pill[color="primary-warning"], .gewijzigd, .warning, [color="warning"]),
:root.mod-christmas sl-rooster-item:is(.gewijzigd,.warning),
:root.mod-christmas sl-rooster-item[data-christmas-status="changed"] {
    background-color:#e2d8fa !important;
    border-left-color:#7952b3 !important;
}
:root.mod-christmas sl-rooster-item:is(.uitval,.vervallen,.cancelled),
:root.mod-christmas sl-rooster-item[data-christmas-status="cancelled"] {
    background-color:#f6d4d0 !important;
    border-left-color:#b94740 !important;
}
.mod-christmas-options #mod-christmas-option .mod-christmas-preview {
    position:relative;
    width:100%;
    aspect-ratio:280/208;
    box-sizing:border-box;
    padding:10px;
    border-radius:10px;
    background:linear-gradient(135deg,#a83940 0%,#773c3b 35%,#28543a 70%,#438052 100%);
    overflow:hidden;
    display:flex;
    align-items:center;
    justify-content:center;
    border:1px solid #d5b477;
}
.mod-christmas-options #mod-christmas-option .mod-christmas-preview img {
    width:100% !important;
    height:auto !important;
    aspect-ratio:1000/560;
    object-fit:contain;
    border-radius:5px;
    box-shadow:0 2px 8px #0005;
}
#mod-christmas-option .mod-christmas-preview .mod-christmas-ribbon {
    position:absolute;
    top:12px;
    right:-40px;
    width:148px;
    padding:4px 0;
    transform:rotate(45deg);
    background:linear-gradient(90deg,#a83940,#76383a);
    color:#fff8ec;
    font-size:11px;
    text-align:center;
    box-shadow:0 2px 5px #0003;
    z-index:2;
}

:root.mod-christmas .berichten-lijst :is(.datum,.date,.tijd,time,[class*="datum"],[class*="date"]) {
    color:#202a23 !important;
    text-shadow:none !important;
}
:root.mod-christmas .mod-christmas-message-placeholder {
    background:rgba(255,248,236,.88) !important;
    color:#202a23 !important;
    border:1px solid #c8b494;
    border-radius:12px;
    padding:24px;
    box-sizing:border-box;
}
:root.mod-christmas .mod-christmas-message-placeholder :is(p,span,a,button) {
    color:#202a23 !important;
    text-shadow:none !important;
}
:root.mod-christmas .mod-christmas-message-placeholder :is(a,button) {color:#28543a !important;}
`;
function installOption() {
    const night = document.getElementById("mod-night-theme");
    const group = night?.parentElement;
    if (!night || !group || !christmasAvailable) return;
    let option = group.querySelector<HTMLElement>("#mod-christmas-option");
    if (!option) {
        option = night.cloneNode(true) as HTMLElement;
        option.id = "mod-christmas-option";
        option.removeAttribute("data-gtm");
        option.setAttribute("aria-label", "Weergave christmas");
        const image = option.querySelector("img");
        if (image) {
            image.src = `data:image/svg+xml,${encodeURIComponent(christmasRoom())}`;
            image.alt = "Kerst";
        }
        const label = option.querySelector("label");
        if (label) {
            const logo = label.querySelector("svg")?.cloneNode(true);
            label.textContent = "Kerst ";
            if (logo) label.append(logo);
        }
        const ribbon = document.createElement("span");
        ribbon.className = "mod-christmas-ribbon";
        ribbon.textContent = "Tot 1 januari";
        if (image) {
            const preview = document.createElement("div");
            preview.className = "mod-christmas-preview";
            image.before(preview);
            preview.append(image, ribbon);
        } else {
            option.append(ribbon);
        }
        const radio = option.querySelector("input");
        if (radio) {
            radio.value = "christmas";
            radio.name = "mod-christmas-theme";
            radio.checked = false;
        }
        group.classList.add("mod-winter-options", "mod-christmas-options");
        (group.querySelector("#mod-winter-option") || night).after(option);
        const select = (event: Event) => {
            event.preventDefault();
            event.stopPropagation();
            set("winterTheme", false);
            set("christmasTheme", true);
            winterTheme();
            christmasTheme();
            setBackground();
        };
        option.addEventListener("click", select);
        option.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") select(event);
        });
        group.addEventListener(
            "click",
            (event) => {
                if (
                    !(event.target instanceof Element) ||
                    event.target.closest("#mod-christmas-option, #mod-winter-option") ||
                    !event.target.closest('.container[role="radio"]') ||
                    !christmasEnabled()
                )
                    return;
                set("christmasTheme", false);
                christmasTheme();
                setBackground();
            },
            true,
        );
    }
    const enabled = christmasEnabled();
    option.setAttribute("aria-checked", String(enabled));
    const radio = option.querySelector("input");
    if (radio) radio.checked = enabled;
    group.classList.toggle("mod-christmas-selected", enabled);
    if (enabled) {
        for (const native of group.querySelectorAll<HTMLElement>(
            '.container[role="radio"]:not(#mod-christmas-option)',
        )) {
            if (native.getAttribute("aria-checked") !== "false")
                native.setAttribute("aria-checked", "false");
            const input = native.querySelector("input");
            if (input?.checked) input.checked = false;
        }
    }
}


function styleChristmasMessages() {
    for (const panel of document.querySelectorAll(".mod-christmas-message-placeholder")) {
        if (!christmasEnabled() || !/selecteer of maak nieuw bericht/i.test(panel.textContent || "")) panel.classList.remove("mod-christmas-message-placeholder");
    }
    if (!christmasEnabled() || !document.querySelector(".berichten-lijst")) return;
    for (const element of document.querySelectorAll<HTMLElement>("p,span,div")) {
        if (element.children.length > 3 || !/^selecteer of maak nieuw bericht$/i.test((element.textContent || "").trim())) continue;
        const parent = element.parentElement;
        if (parent && !parent.closest(".berichten-lijst")) {
            const panel = parent.querySelector("svg,img") ? parent : parent.parentElement;
            if (panel && !panel.closest(".berichten-lijst") && (panel.textContent || "").trim().length < 100) panel.classList.add("mod-christmas-message-placeholder");
        }
    }
}
export function christmasTheme() { styleChristmasMessages(); if (christmasEnabled()) { for (const item of document.querySelectorAll<HTMLElement>("sl-rooster-item")) { const pills = Array.from(item.querySelectorAll("hmy-pill")); const cancelled = pills.some(pill => /^(valt uit|uitval|vervallen)$/i.test((pill.textContent || "").trim())); const changed = pills.some(pill => /^toets\b/i.test((pill.textContent || "").trim())) || !!item.querySelector("[aria-label*=\"gewijzig\" i], [title*=\"gewijzig\" i]"); const status = cancelled ? "cancelled" : changed ? "changed" : ""; if (item.dataset.christmasStatus !== status) item.dataset.christmasStatus = status; } } if (!document.getElementById("mod-christmas-style")) { const style = document.createElement("style"); style.id = "mod-christmas-style"; style.textContent = css; document.head.append(style); } const enabled = christmasEnabled(); document.documentElement.classList.toggle("mod-christmas", enabled); if (enabled && !document.getElementById("mod-christmas-room")) { const layer = document.createElement("div"); layer.id = "mod-christmas-room"; layer.setAttribute("aria-hidden","true"); layer.innerHTML = christmasRoom(); document.getElementById("somtoday-mod")?.append(layer); } else if (!enabled) document.getElementById("mod-christmas-room")?.remove(); installOption(); }
