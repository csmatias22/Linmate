# Linmate: mittauksen käyttöönotto – luonnos, EI JULKAISTU

**Älä yhdistä tätä haaraa mainiin ennen GTM-työtilan tarkistusta ja Matias Linnan hyväksyntää.** Ylläpidetään nykyiset Google-tunnukset: GTM-M68J9QDF, GA4 G-4Z6DWW2BFK, Ads AW-18597690584 ja nykyinen konversiotunniste. Meta Pixel 2336634737169364.

## GTM:n julkaisematon työtila
- Nykyinen GA4-tagi: vaihda käynnistystapa custom event `linmate_analytics_consent_granted`; edellytä analytics_storage. Tarkista ettei GA4-tagi ole kytketty Ads-kohteeseen, joka lähettäisi tapahtumia ilman markkinointisuostumusta.
- Nykyinen Google Ads -tagi ja mahdollinen Conversion Linker: custom event `linmate_ads_consent_granted`, edellytä ad_storage ja ad_user_data; mainonnan personointiin ad_personalization. Tarkista kaikki nykyiset tagit, kytketyt kohteet ja mahdolliset suoralla tapahtumalla aktivoituvat tagit. Älä muuta konversiotavoitteita, kampanjoita, budjettia, tilitunnuksia tai attribuutiota.
- Edellisellä kierroksella tallennettu Meta PageView -luonnos: custom event `linmate_meta_consent_granted`. Lisää varmistuksena ad_storage-tarkistus ja varmista, että se alustuu ennen Lead-tapahtumaa.
- Uusi Meta Lead -tagi, oma HTML, custom event `linmate_meta_lead`, edellytä ad_storage. Koodi:
  `<script>if(typeof window.fbq==='function' && window.__linmateMetaPixelLoaded){window.fbq('trackSingle','2336634737169364','Lead');}</script>`
- Oletus on denied kaikille Google Consent Mode v2:n neljälle tyypille. Sivusto ei lataa GTM:ää ennen vähintään yhden valinnaisen käyttötarkoituksen hyväksyntää. **Osittainen hyväksyntä edellyttää nimenomaan GTM:n yllä olevia tagikohtaisia rajoituksia.**
- Mainostili: nykyinen henkilökohtainen Linmate-mainostili ei ole näkyvissä yritysportfolion yhdistettävissä olevissa resursseissa. Selvitä käyttöoikeuden pyytäminen; älä siirrä omistajuutta tai muuta laskutusta ilman erillistä hyväksyntää.

## Testaus ennen julkaisemista
1. Testaa erillisessä kehitysympäristössä GTM Preview -tilassa. Ei evästeitä/verkostopyyntöjä Googlelle tai Metalle ennen valintaa, ei valinnaisia tageja hylkäyksellä.
2. Vain analytiikka: GA4 PageView, ei Meta/Ads; vain markkinointi: Ads ja Meta PageView, ei GA4; kaikki: molemmat. Tarkista Tag Assistant, selaimen Network/Storage, GA4 DebugView ja Meta Test Events. Tarkista myös mahdollisesti kytketyt Google-kohteet.
3. Tarkista kaikki kolme Web3Forms-lomaketta ja todellinen onnistunut redirect (erillisellä sovitulla testilähetyksellä). Lead ja nykyinen Ads-konversio vain kerran tuoreesta lähetyksestä; sivun suora avaus/päivitys ei konversiota. Natiivin redirectin selainmerkintä on heuristiikka, ei palvelimelta vahvistettu tosite. Varmista että lomake ei vaihda originia www/non-www (sessionStorage on origin-kohtainen). Testaa epäonnistunut lähetys ja 30 min vanheneminen.
4. Muuta evästevalinta, varmista että valinnaiset evästeet poistetaan mahdollisuuksien mukaan, uudet tapahtumat loppuvat ja sivu toimii. Testaa puhelin/tabletti/keyboard sekä 180 päivän vanhentuminen.
5. Tarkista tietosuojateksti: täsmälliset Google/Meta-evästeiden nimet, todelliset säilytysajat, siirtoperusteet, palveluntarjoajien sopimukset sekä OP-rahoituslaskurin mahdollinen ulkoinen liikenne. Luonnos ei ole juridinen auditointi. Älä muuta yhteydenottolomakkeita eikä OP-laskuria ilman tarvetta.
6. Hyväksynnän jälkeen koordinoi GTM-/verkkosivujulkaisu. Julkaise tarkistetut tagirajoitukset ensin, sitten sivusto nopeasti perään; siirtymässä vanhan sivuston mittaus voi hetkeksi keskeytyä. Varmista toiminta tuotannossa. Palautus edellisiin versioihin tarvittaessa, ei kampanja- tai tilimuutoksia.

## Kolme lomakesivua: avoin kytkentä
Etusivu index.html, lampokamerakuvaus.html ja yhteystiedot.html on jätetty muuttamatta luonnoshaarassa, koska GitHub-työkalu esti niiden sisällön uudelleentallentamisen olemassa olevan Web3Forms-avaimen takia. Ennen julkaisua vaihda näillä kolmella sivulla nykyinen GTM:n suora script-elementti ja sen dataLayer/gtag-alustus seuraaviin (älä muuta lomakkeita tai niiden nykyisiä avaimia):

```html
<script src="assets/consent.js"></script>
<link rel="stylesheet" href="assets/consent.css"/>
```

ÄLÄ yhdistä tätä keskeneräistä haaraa ennen kuin myös nämä kolme sivua on tarkistettu ja kytketty turvallisesti.
