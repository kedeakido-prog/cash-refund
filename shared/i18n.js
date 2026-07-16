/**
 * CASH REFUND — Multilingual Translation System v3
 * Complete rewrite — instant language switching, no refresh required
 * Strategy: store source text as keys, rebuild DOM text on every language change
 */

const I18n = (() => {

  const LANGUAGES = [
    { code:'en', label:'English',    flag:'🇬🇧', dir:'ltr' },
    { code:'fr', label:'Français',   flag:'🇫🇷', dir:'ltr' },
    { code:'es', label:'Español',    flag:'🇪🇸', dir:'ltr' },
    { code:'nl', label:'Nederlands', flag:'🇳🇱', dir:'ltr' },
    { code:'de', label:'Deutsch',    flag:'🇩🇪', dir:'ltr' },
    { code:'ar', label:'العربية',    flag:'🇸🇦', dir:'rtl' },
  ];

  // ── Full translation dictionary ─────────────────────────────────────
  const T = {
    /* ── Navigation ─────────────────────────────── */
    'nav.home':          {en:'Home',          fr:'Accueil',        es:'Inicio',          nl:'Home',           de:'Startseite',        ar:'الرئيسية'},
    'nav.about':         {en:'About Us',      fr:'À propos',       es:'Sobre Nosotros',  nl:'Over Ons',       de:'Über Uns',          ar:'من نحن'},
    'nav.services':      {en:'Services',      fr:'Services',       es:'Servicios',       nl:'Diensten',       de:'Dienste',           ar:'الخدمات'},
    'nav.how':           {en:'How It Works',  fr:'Comment ça Marche',es:'Cómo Funciona', nl:'Hoe Het Werkt',  de:'So Funktioniert Es',ar:'كيف يعمل'},
    'nav.pricing':       {en:'Pricing',       fr:'Tarifs',         es:'Precios',         nl:'Prijzen',        de:'Preise',            ar:'الأسعار'},
    'nav.blog':          {en:'Blog',          fr:'Blog',           es:'Blog',            nl:'Blog',           de:'Blog',              ar:'المدونة'},
    'nav.faq':           {en:'FAQ',           fr:'FAQ',            es:'Preguntas',       nl:'Veelgestelde vragen',de:'FAQ',            ar:'الأسئلة'},
    'nav.contact':       {en:'Contact',       fr:'Contact',        es:'Contacto',        nl:'Contact',        de:'Kontakt',           ar:'اتصل بنا'},
    'nav.submit':        {en:'Submit Claim',  fr:'Soumettre',      es:'Enviar',          nl:'Claim Indienen', de:'Einreichen',        ar:'تقديم مطالبة'},
    'nav.track':         {en:'Track Claim',   fr:'Suivre',         es:'Rastrear',        nl:'Claim Volgen',   de:'Verfolgen',         ar:'تتبع المطالبة'},

    /* ── Hero ────────────────────────────────────── */
    'hero.label':        {en:'Comprehensive Refund Solutions',fr:'Solutions de Remboursement Complètes',es:'Soluciones de Reembolso Completas',nl:'Uitgebreide Terugbetalingsoplossingen',de:'Umfassende Rückerstattungslösungen',ar:'حلول استرداد شاملة'},
    'hero.desc':         {en:'Stop leaving money on the table. Our enterprise-grade platform recovers lost refunds, handles shipment claims, and manages returns globally with a 96% success rate.',fr:"Ne laissez plus d'argent sur la table. Notre plateforme entreprise récupère les remboursements perdus avec un taux de 96%.",es:'Deja de perder dinero. Nuestra plataforma recupera reembolsos con un índice de éxito del 96%.',nl:'Stop met geld laten liggen. Ons platform herstelt verloren terugbetalingen met een succespercentage van 96%.',de:'Hören Sie auf, Geld zu verlieren. Unsere Plattform stellt Erstattungen mit 96% Erfolgsquote wieder her.',ar:'توقف عن خسارة أموالك. منصتنا تسترد المبالغ بنسبة نجاح 96%.'},
    'hero.desc.start':   {en:'Stop leaving money on the table.',fr:"Ne laissez plus d'argent sur la table.",es:'Deja de perder dinero.',nl:'Stop met geld laten liggen.',de:'Hören Sie auf, Geld zu verlieren.',ar:'توقف عن خسارة أموالك.'},
    'hero.cta.submit':   {en:'Submit Your Claim',fr:'Soumettre votre Réclamation',es:'Enviar su Reclamo',nl:'Dien Uw Claim In',de:'Anspruch einreichen',ar:'قدم مطالبتك'},
    'hero.cta.track':    {en:'Track Refund',fr:'Suivre le Remboursement',es:'Rastrear Reembolso',nl:'Terugbetaling Volgen',de:'Erstattung verfolgen',ar:'تتبع الاسترداد'},
    'hero.metric.recovered': {en:'Recovered',fr:'Récupéré',es:'Recuperado',nl:'Teruggevorderd',de:'Zurückgewonnen',ar:'تم الاسترداد'},
    'hero.metric.customers': {en:'Happy Customers',fr:'Clients Satisfaits',es:'Clientes Satisfechos',nl:'Tevreden Klanten',de:'Zufriedene Kunden',ar:'عملاء سعداء'},
    'hero.metric.countries': {en:'Countries',fr:'Pays',es:'Países',nl:'Landen',de:'Länder',ar:'دولة'},

    /* ── Section titles ──────────────────────────── */
    'section.services.title': {en:'Our Services',fr:'Nos Services',es:'Nuestros Servicios',nl:'Onze Diensten',de:'Unsere Dienste',ar:'خدماتنا'},
    'section.services.desc':  {en:'Comprehensive refund recovery solutions for every situation',fr:'Solutions complètes pour chaque situation',es:'Soluciones integrales para cada situación',nl:'Uitgebreide terugvorderingsoplossingen voor elke situatie',de:'Umfassende Lösungen für jede Situation',ar:'حلول شاملة لكل حالة'},
    'section.how.title':      {en:'How It Works',fr:'Comment ça Marche',es:'Cómo Funciona',nl:'Hoe Het Werkt',de:'So Funktioniert Es',ar:'كيف يعمل'},
    'section.how.desc':       {en:'Simple, transparent process from submission to recovery',fr:'Processus simple et transparent',es:'Proceso simple y transparente',nl:'Eenvoudig, transparant proces van indiening tot herstel',de:'Einfacher, transparenter Prozess',ar:'عملية بسيطة وشفافة'},
    'section.why.title':      {en:'Why Choose CASH REFUND',fr:'Pourquoi Choisir CASH REFUND',es:'Por Qué Elegir CASH REFUND',nl:'Waarom CASH REFUND Kiezen',de:'Warum CASH REFUND Wählen',ar:'لماذا CASH REFUND'},
    'section.why.desc':       {en:'Industry-leading advantages that set us apart',fr:'Avantages qui nous distinguent',es:'Ventajas que nos diferencian',nl:'Toonaangevende voordelen die ons onderscheiden',de:'Vorteile, die uns auszeichnen',ar:'مزايا تميزنا'},
    'section.testimonials.title': {en:'Customer Testimonials',fr:'Témoignages Clients',es:'Testimonios de Clientes',nl:'Klantgetuigenissen',de:'Kundenbewertungen',ar:'شهادات العملاء'},
    'section.testimonials.desc':  {en:'Real stories from customers who recovered their refunds',fr:'Vraies histoires de clients qui ont récupéré leurs remboursements',es:'Historias reales de clientes que recuperaron sus reembolsos',nl:'Echte verhalen van klanten die hun terugbetalingen hebben teruggevorderd',de:'Echte Geschichten zufriedener Kunden',ar:'قصص حقيقية من عملاء استردوا مبالغهم'},
    'section.faq.title':      {en:'Frequently Asked Questions',fr:'Questions Fréquemment Posées',es:'Preguntas Frecuentes',nl:'Veelgestelde Vragen',de:'Häufig Gestellte Fragen',ar:'الأسئلة الشائعة'},
    'section.faq.desc':       {en:'Find answers to common questions about our services',fr:'Trouvez des réponses aux questions courantes',es:'Encuentre respuestas a preguntas comunes',nl:'Vind antwoorden op veelgestelde vragen over onze diensten',de:'Finden Sie Antworten auf häufige Fragen',ar:'اعثر على إجابات للأسئلة الشائعة'},

    /* ── How It Works steps ──────────────────────── */
    'step.1.title':  {en:'Submit Your Claim Information',fr:'Soumettez vos Informations',es:'Envíe su Información',nl:'Dien Uw Claiminformatie In',de:'Informationen einreichen',ar:'تقديم معلومات المطالبة'},
    'step.2.title':  {en:'Upload Supporting Documentation',fr:'Télécharger les Documents',es:'Cargar Documentación',nl:'Upload Ondersteunende Documentatie',de:'Dokumente hochladen',ar:'رفع المستندات'},
    'step.3.title':  {en:'Claim Review and Verification',fr:'Révision et Vérification',es:'Revisión y Verificación',nl:'Claim Beoordeling en Verificatie',de:'Überprüfung und Verifizierung',ar:'مراجعة والتحقق'},
    'step.4.title':  {en:'Refund Eligibility Assessment',fr:"Évaluation d'Éligibilité",es:'Evaluación de Elegibilidad',nl:'Terugbetalingsgeschiktheidsbeoordeling',de:'Erstattungsberechtigungsprüfung',ar:'تقييم الأهلية'},
    'step.5.title':  {en:'Processing and Tracking',fr:'Traitement et Suivi',es:'Procesamiento y Seguimiento',nl:'Verwerking en Tracking',de:'Verarbeitung und Verfolgung',ar:'المعالجة والتتبع'},
    'step.6.title':  {en:'Refund Recovery and Completion',fr:'Récupération et Finalisation',es:'Recuperación y Finalización',nl:'Terugvordering en Afronding',de:'Erstattung und Abschluss',ar:'الاسترداد والإتمام'},
    'step.1.desc':   {en:'Fill out our simple online form with your purchase details and reason for refund.'},
    'step.2.desc':   {en:'Upload supporting documents such as receipts, tracking info, and correspondence.'},
    'step.3.desc':   {en:'Our team verifies your claim and assesses its validity based on merchant policies.'},
    'step.4.desc':   {en:'We negotiate directly with merchants and carriers on your behalf.'},
    'step.5.desc':   {en:'Once approved, we process the refund through secure payment channels.'},
    'step.6.desc':   {en:'Your refund is transferred directly to your original payment method or bank account.'},
    'step.time.5min':   {en:'5 minutes'},
    'step.time.10min':  {en:'10 minutes'},
    'step.time.12days': {en:'1-2 days'},
    'step.time.310days':{en:'3-10 days'},
    'step.time.25days': {en:'2-5 days'},
    'step.time.13days': {en:'1-3 days'},

    /* ── Features / Why cards ────────────────────── */
    'feature.fast.title':     {en:'Fast Processing',fr:'Traitement Rapide',es:'Procesamiento Rápido',nl:'Snelle Verwerking',de:'Schnelle Bearbeitung',ar:'معالجة سريعة'},
    'feature.fast.desc':      {en:'Get your refund approved in as little as 15 days',fr:'Obtenez votre remboursement en 15 jours',es:'Obtenga su reembolso en 15 días',nl:'Laat uw terugbetaling goedkeuren in slechts 15 dagen',de:'Erstattung in nur 15 Tagen',ar:'احصل على موافقة في 15 يوماً'},
    'feature.secure.title':   {en:'Secure Claims',fr:'Réclamations Sécurisées',es:'Reclamaciones Seguras',nl:'Veilige Claims',de:'Sichere Ansprüche',ar:'مطالبات آمنة'},
    'feature.secure.desc':    {en:'Enterprise-level encryption protects your data',fr:'Un chiffrement de niveau entreprise protège vos données',es:'Cifrado empresarial protege sus datos',nl:'Versleuteling op bedrijfsniveau beschermt uw gegevens',de:'Verschlüsselung auf Unternehmensebene schützt Ihre Daten',ar:'تشفير على مستوى المؤسسات يحمي بياناتك'},
    'feature.global.title':   {en:'Global Coverage',fr:'Couverture Mondiale',es:'Cobertura Global',nl:'Wereldwijde Dekking',de:'Globale Abdeckung',ar:'تغطية عالمية'},
    'feature.global.desc':    {en:'We serve customers in 127+ countries worldwide',fr:'Nous servons des clients dans 127+ pays',es:'Servimos clientes en más de 127 países',nl:'Wij bedienen klanten in meer dan 127 landen wereldwijd',de:'Wir bedienen Kunden in 127+ Ländern',ar:'نخدم العملاء في 127 دولة'},
    'feature.success.title':  {en:'High Success Rate',fr:'Taux de Réussite Élevé',es:'Alta Tasa de Éxito',nl:'Hoog Slaagpercentage',de:'Hohe Erfolgsquote',ar:'معدل نجاح مرتفع'},
    'feature.success.desc':   {en:'78% of claims are approved and fully recovered',fr:'78% des réclamations sont approuvées',es:'78% de los reclamos son aprobados',nl:'78% van de claims wordt goedgekeurd en volledig teruggevorderd',de:'78% der Ansprüche werden genehmigt',ar:'78% من المطالبات معتمدة ومستردة'},
    'feature.expert.title':   {en:'Expert Team',fr:"Équipe d'Experts",es:'Equipo de Expertos',nl:'Expertenteam',de:'Expertenteam',ar:'فريق خبراء'},
    'feature.expert.desc':    {en:'Industry veterans with decades of experience',fr:"Vétérans de l'industrie avec des décennies d'expérience",es:'Veteranos de la industria con décadas de experiencia',nl:'Industrieveteranen met decennia aan ervaring',de:'Branchenveteranen mit jahrzehntelanger Erfahrung',ar:'خبراء الصناعة بخبرة عقود'},
    'feature.tracking.title': {en:'Real-Time Tracking',fr:'Suivi en Temps Réel',es:'Seguimiento en Tiempo Real',nl:'Realtime Tracking',de:'Echtzeit-Verfolgung',ar:'تتبع في الوقت الفعلي'},
    'feature.tracking.desc':  {en:'Monitor your claim status 24/7 from your dashboard',fr:'Surveillez votre statut 24h/24 depuis votre tableau de bord',es:'Monitoree su estado 24/7 desde su panel',nl:'Bewaak uw claimstatus 24/7 vanuit uw dashboard',de:'Überwachen Sie Ihren Anspruchsstatus rund um die Uhr',ar:'راقب حالة مطالبتك على مدار الساعة'},
    'feature.auto.title':     {en:'Automated Systems',fr:'Systèmes Automatisés',es:'Sistemas Automatizados',nl:'Geautomatiseerde Systemen',de:'Automatisierte Systeme',ar:'أنظمة آلية'},
    'feature.auto.desc':      {en:'AI-powered verification and processing',fr:"Vérification et traitement alimentés par l'IA",es:'Verificación y procesamiento con IA',nl:'AI-aangedreven verificatie en verwerking',de:'KI-gestützte Verifizierung und Verarbeitung',ar:'التحقق والمعالجة بالذكاء الاصطناعي'},
    'feature.security.title': {en:'Enterprise Security',fr:'Sécurité Entreprise',es:'Seguridad Empresarial',nl:'Bedrijfsbeveiliging',de:'Unternehmenssicherheit',ar:'أمان المؤسسات'},
    'feature.security.desc':  {en:'ISO 27001 certified security standards',fr:'Normes de sécurité certifiées ISO 27001',es:'Estándares de seguridad certificados ISO 27001',nl:'ISO 27001 gecertificeerde beveiligingsnormen',de:'ISO 27001 zertifizierte Sicherheitsstandards',ar:'معايير أمان معتمدة ISO 27001'},

    /* ── Buttons ─────────────────────────────────── */
    'btn.start.claim':    {en:'Start Your Claim',fr:'Commencer votre Réclamation',es:'Iniciar su Reclamo',nl:'Uw Claim Starten',de:'Anspruch starten',ar:'ابدأ مطالبتك'},
    'btn.get.started':    {en:'Get Started',fr:'Commencer',es:'Empezar',nl:'Aan de slag',de:'Loslegen',ar:'ابدأ الآن'},
    'btn.learn.more':     {en:'Learn More',fr:'En Savoir Plus',es:'Más Información',nl:'Meer Informatie',de:'Mehr erfahren',ar:'اعرف أكثر'},
    'btn.submit.claim':   {en:'Submit Claim',fr:'Soumettre la Réclamation',es:'Enviar Reclamo',nl:'Claim Indienen',de:'Anspruch Einreichen',ar:'تقديم المطالبة'},
    'btn.track.claim':    {en:'Track Refund',fr:'Suivre le Remboursement',es:'Rastrear Reembolso',nl:'Terugbetaling Volgen',de:'Erstattung Verfolgen',ar:'تتبع الاسترداد'},
    'btn.search':         {en:'Search',fr:'Rechercher',es:'Buscar',nl:'Zoeken',de:'Suchen',ar:'بحث'},
    'btn.next':           {en:'Next',fr:'Suivant',es:'Siguiente',nl:'Volgende',de:'Weiter',ar:'التالي'},
    'btn.previous':       {en:'Previous',fr:'Précédent',es:'Anterior',nl:'Vorige',de:'Zurück',ar:'السابق'},
    'btn.subscribe':      {en:'Subscribe',fr:"S'abonner",es:'Suscribirse',nl:'Abonneren',de:'Abonnieren',ar:'اشترك'},
    'btn.send.message':   {en:'Send Message',fr:'Envoyer le Message',es:'Enviar Mensaje',nl:'Bericht Versturen',de:'Nachricht senden',ar:'إرسال الرسالة'},
    'btn.contact.team':   {en:'Contact Our Team',fr:'Contacter notre Équipe',es:'Contactar nuestro Equipo',nl:'Ons Team Contacteren',de:'Unser Team kontaktieren',ar:'تواصل مع فريقنا'},
    'btn.view.all.claims':{en:'View All Claims',fr:'Voir Toutes les Réclamations',es:'Ver Todas las Reclamaciones',nl:'Alle Claims Bekijken',de:'Alle Ansprüche anzeigen',ar:'عرض جميع المطالبات'},
    'btn.back.home':      {en:'Back to Home',fr:"Retour à l'Accueil",es:'Volver al Inicio',nl:'Terug naar Home',de:'Zurück zur Startseite',ar:'العودة للرئيسية'},
    'btn.download.pdf':   {en:'Download Official PDF Confirmation',fr:'Télécharger la Confirmation PDF',es:'Descargar Confirmación PDF',nl:'Officiële PDF-Bevestiging Downloaden',de:'PDF-Bestätigung herunterladen',ar:'تنزيل تأكيد PDF الرسمي'},
    'btn.download.cert':  {en:'Download Refund Certificate',fr:'Télécharger le Certificat',es:'Descargar Certificado',nl:'Terugbetalingscertificaat Downloaden',de:'Zertifikat herunterladen',ar:'تنزيل شهادة الاسترداد'},
    'btn.save':           {en:'Save',fr:'Enregistrer',es:'Guardar',nl:'Opslaan',de:'Speichern',ar:'حفظ'},
    'btn.cancel':         {en:'Cancel',fr:'Annuler',es:'Cancelar',nl:'Annuleren',de:'Abbrechen',ar:'إلغاء'},
    'btn.save.changes':   {en:'Save Changes',fr:'Enregistrer les Modifications',es:'Guardar Cambios',nl:'Wijzigingen Opslaan',de:'Änderungen Speichern',ar:'حفظ التغييرات'},
    'btn.add.new':        {en:'Add New',fr:'Ajouter Nouveau',es:'Agregar Nuevo',nl:'Nieuw Toevoegen',de:'Neu hinzufügen',ar:'إضافة جديد'},
    'btn.edit':           {en:'Edit',fr:'Modifier',es:'Editar',nl:'Bewerken',de:'Bearbeiten',ar:'تعديل'},
    'btn.delete':         {en:'Delete',fr:'Supprimer',es:'Eliminar',nl:'Verwijderen',de:'Löschen',ar:'حذف'},
    'btn.approve':        {en:'Approve',fr:'Approuver',es:'Aprobar',nl:'Goedkeuren',de:'Genehmigen',ar:'موافقة'},
    'btn.reject':         {en:'Reject',fr:'Rejeter',es:'Rechazar',nl:'Afwijzen',de:'Ablehnen',ar:'رفض'},
    'btn.view':           {en:'View',fr:'Voir',es:'Ver',nl:'Bekijken',de:'Anzeigen',ar:'عرض'},
    'btn.export':         {en:'Export',fr:'Exporter',es:'Exportar',nl:'Exporteren',de:'Exportieren',ar:'تصدير'},
    'btn.filter':         {en:'Filter',fr:'Filtrer',es:'Filtrar',nl:'Filteren',de:'Filtern',ar:'فلتر'},
    'btn.refresh':        {en:'Refresh',fr:'Actualiser',es:'Actualizar',nl:'Vernieuwen',de:'Aktualisieren',ar:'تحديث'},
    'btn.logout':         {en:'Logout',fr:'Déconnexion',es:'Cerrar Sesión',nl:'Uitloggen',de:'Abmelden',ar:'تسجيل الخروج'},
    'btn.login':          {en:'Login',fr:'Connexion',es:'Iniciar Sesión',nl:'Inloggen',de:'Anmelden',ar:'تسجيل الدخول'},
    'btn.browse.faq':     {en:'Browse FAQ',fr:'Parcourir FAQ',es:'Explorar Preguntas',nl:'FAQ Bekijken',de:'FAQ durchsuchen',ar:'تصفح الأسئلة الشائعة'},
    'btn.track.my.claim': {en:'Track Your Claim',fr:'Suivre votre Réclamation',es:'Rastrear su Reclamo',nl:'Uw Claim Volgen',de:'Ihren Anspruch verfolgen',ar:'تتبع مطالبتك'},

    /* ── Forms ───────────────────────────────────── */
    'form.first.name':    {en:'First Name',fr:'Prénom',es:'Nombre',nl:'Voornaam',de:'Vorname',ar:'الاسم الأول'},
    'form.last.name':     {en:'Last Name',fr:'Nom de Famille',es:'Apellido',nl:'Achternaam',de:'Nachname',ar:'اسم العائلة'},
    'form.email':         {en:'Email Address',fr:'Adresse Email',es:'Correo Electrónico',nl:'E-mailadres',de:'E-Mail-Adresse',ar:'عنوان البريد الإلكتروني'},
    'form.phone':         {en:'Phone Number',fr:'Numéro de Téléphone',es:'Número de Teléfono',nl:'Telefoonnummer',de:'Telefonnummer',ar:'رقم الهاتف'},
    'form.country':       {en:'Country',fr:'Pays',es:'País',nl:'Land',de:'Land',ar:'البلد'},
    'form.address':       {en:'Address',fr:'Adresse',es:'Dirección',nl:'Adres',de:'Adresse',ar:'العنوان'},
    'form.merchant':      {en:'Merchant Name',fr:'Nom du Marchand',es:'Nombre del Comerciante',nl:'Handelaarsnaam',de:'Händlername',ar:'اسم التاجر'},
    'form.order.number':  {en:'Order Number',fr:'Numéro de Commande',es:'Número de Pedido',nl:'Bestelnummer',de:'Bestellnummer',ar:'رقم الطلب'},
    'form.claim.amount':  {en:'Claim Amount',fr:'Montant de la Réclamation',es:'Monto del Reclamo',nl:'Claimbedrag',de:'Anspruchsbetrag',ar:'مبلغ المطالبة'},
    'form.refund.type':   {en:'Refund Type',fr:'Type de Remboursement',es:'Tipo de Reembolso',nl:'Terugbetalingstype',de:'Erstattungsart',ar:'نوع الاسترداد'},
    'form.purchase.date': {en:'Purchase Date',fr:"Date d'Achat",es:'Fecha de Compra',nl:'Aankoopdatum',de:'Kaufdatum',ar:'تاريخ الشراء'},
    'form.description':   {en:'Describe Your Claim',fr:'Décrivez votre Réclamation',es:'Describa su Reclamo',nl:'Beschrijf Uw Claim',de:'Beschreiben Sie Ihren Anspruch',ar:'وصف مطالبتك'},
    'form.claim.id':      {en:'Claim ID',fr:'ID de Réclamation',es:'ID de Reclamo',nl:'Claim-ID',de:'Anspruchs-ID',ar:'معرف المطالبة'},
    'form.select.type':   {en:'Select refund type',fr:'Sélectionnez le type',es:'Seleccione el tipo',nl:'Selecteer terugbetalingstype',de:'Typ auswählen',ar:'اختر نوع الاسترداد'},
    'form.enquiry.type':  {en:'Enquiry Type',fr:"Type d'Enquête",es:'Tipo de Consulta',nl:'Soort Aanvraag',de:'Anfragetyp',ar:'نوع الاستفسار'},
    'form.message':       {en:'Message',fr:'Message',es:'Mensaje',nl:'Bericht',de:'Nachricht',ar:'الرسالة'},
    'form.company':       {en:'Company (Optional)',fr:'Entreprise (Optionnel)',es:'Empresa (Opcional)',nl:'Bedrijf (Optioneel)',de:'Unternehmen (Optional)',ar:'الشركة (اختياري)'},
    'form.password':      {en:'Password',fr:'Mot de passe',es:'Contraseña',nl:'Wachtwoord',de:'Passwort',ar:'كلمة المرور'},
    'form.username':      {en:'Username',fr:"Nom d'utilisateur",es:'Nombre de usuario',nl:'Gebruikersnaam',de:'Benutzername',ar:'اسم المستخدم'},
    'form.email.newsletter': {en:'Subscribe to our newsletter',fr:'Abonnez-vous à notre newsletter',es:'Suscríbase a nuestro boletín',nl:'Abonneer op onze nieuwsbrief',de:'Newsletter abonnieren',ar:'اشترك في نشرتنا'},

    /* ── Footer ──────────────────────────────────── */
    'footer.tagline':     {en:'Recover every dollar you deserve with our enterprise-grade refund management platform.',fr:'Récupérez chaque euro avec notre plateforme de gestion des remboursements.',es:'Recupere cada dólar con nuestra plataforma de gestión de reembolsos.',nl:'Herstel elke euro die u verdient met ons terugbetalingsbeheerplatform.',de:'Holen Sie sich jeden Euro zurück mit unserer Unternehmensplattform.',ar:'استرد كل دولار مع منصتنا الاحترافية.'},
    'footer.newsletter':  {en:'Get updates on refund recovery tips and industry news.',fr:'Recevez des conseils sur la récupération de remboursements.',es:'Reciba consejos sobre recuperación de reembolsos.',nl:'Ontvang updates over terugbetalingstips en bedrijfsnieuws.',de:'Erhalten Sie Tipps zur Erstattungswiederherstellung.',ar:'احصل على تحديثات ونصائح الاسترداد.'},
    'footer.rights':      {en:'All rights reserved.',fr:'Tous droits réservés.',es:'Todos los derechos reservados.',nl:'Alle rechten voorbehouden.',de:'Alle Rechte vorbehalten.',ar:'جميع الحقوق محفوظة.'},
    'footer.privacy':     {en:'Privacy Policy',fr:'Politique de Confidentialité',es:'Política de Privacidad',nl:'Privacybeleid',de:'Datenschutzrichtlinie',ar:'سياسة الخصوصية'},
    'footer.terms':       {en:'Terms & Conditions',fr:'Termes et Conditions',es:'Términos y Condiciones',nl:'Algemene Voorwaarden',de:'AGB',ar:'الشروط والأحكام'},
    'footer.cookies':     {en:'Cookie Policy',fr:'Politique de Cookies',es:'Política de Cookies',nl:'Cookiebeleid',de:'Cookie-Richtlinie',ar:'سياسة الكوكيز'},
    'footer.company':     {en:'Company',fr:'Entreprise',es:'Empresa',nl:'Bedrijf',de:'Unternehmen',ar:'الشركة'},
    'footer.resources':   {en:'Resources',fr:'Ressources',es:'Recursos',nl:'Bronnen',de:'Ressourcen',ar:'الموارد'},
    'footer.services':    {en:'Services',fr:'Services',es:'Servicios',nl:'Diensten',de:'Dienste',ar:'الخدمات'},
    'footer.help':        {en:'Help Center',fr:"Centre d'Aide",es:'Centro de Ayuda',nl:'Helpcentrum',de:'Hilfecenter',ar:'مركز المساعدة'},
    'footer.docs':        {en:'Documentation',fr:'Documentation',es:'Documentación',nl:'Documentatie',de:'Dokumentation',ar:'التوثيق'},
    'footer.shipment':    {en:'Shipment Refunds',fr:"Remboursements d'Expédition",es:'Reembolsos de Envío',nl:'Verzendterugbetalingen',de:'Versanderstattungen',ar:'استردادات الشحن'},
    'footer.lost':        {en:'Lost Packages',fr:'Colis Perdus',es:'Paquetes Perdidos',nl:'Verloren Pakketten',de:'Verlorene Pakete',ar:'الطرود المفقودة'},
    'footer.returns':     {en:'Return Management',fr:'Gestion des Retours',es:'Gestión de Devoluciones',nl:'Retournenbeheer',de:'Retourenmanagement',ar:'إدارة المرتجعات'},
    'footer.enterprise':  {en:'Enterprise Solutions',fr:'Solutions Entreprise',es:'Soluciones Empresariales',nl:'Bedrijfsoplossingen',de:'Unternehmenslösungen',ar:'حلول المؤسسات'},

    /* ── Admin Panel ─────────────────────────────── */
    'admin.panel':        {en:'Admin Panel',fr:'Panneau Admin',es:'Panel de Admin',nl:'Beheerderspaneel',de:'Admin-Panel',ar:'لوحة الإدارة'},
    'admin.dashboard':    {en:'Dashboard',fr:'Tableau de Bord',es:'Panel Principal',nl:'Dashboard',de:'Dashboard',ar:'لوحة التحكم'},
    'admin.claims':       {en:'Claims',fr:'Réclamations',es:'Reclamaciones',nl:'Claims',de:'Ansprüche',ar:'المطالبات'},
    'admin.customers':    {en:'Customers',fr:'Clients',es:'Clientes',nl:'Klanten',de:'Kunden',ar:'العملاء'},
    'admin.emails':       {en:'Email Center',fr:'Centre Email',es:'Centro de Email',nl:'E-mailcentrum',de:'E-Mail-Center',ar:'مركز البريد'},
    'admin.tickets':      {en:'Support Tickets',fr:'Tickets Support',es:'Tickets de Soporte',nl:'Supporttickets',de:'Support-Tickets',ar:'تذاكر الدعم'},
    'admin.analytics':    {en:'Analytics',fr:'Analytique',es:'Analíticas',nl:'Analyse',de:'Analytik',ar:'التحليلات'},
    'admin.blog':         {en:'Blog',fr:'Blog',es:'Blog',nl:'Blog',de:'Blog',ar:'المدونة'},
    'admin.settings':     {en:'Settings',fr:'Paramètres',es:'Configuración',nl:'Instellingen',de:'Einstellungen',ar:'الإعدادات'},
    'admin.view.site':    {en:'View Site',fr:'Voir le Site',es:'Ver el Sitio',nl:'Site Bekijken',de:'Website Anzeigen',ar:'عرض الموقع'},
    'admin.logout':       {en:'Logout',fr:'Déconnexion',es:'Cerrar Sesión',nl:'Uitloggen',de:'Abmelden',ar:'تسجيل الخروج'},
    'admin.welcome':      {en:'Welcome back',fr:'Bon retour',es:'Bienvenido de nuevo',nl:'Welkom terug',de:'Willkommen zurück',ar:'مرحباً بعودتك'},
    'admin.today':        {en:'Today',fr:"Aujourd'hui",es:'Hoy',nl:'Vandaag',de:'Heute',ar:'اليوم'},

    /* ── Admin Stats ─────────────────────────────── */
    'stat.total.claims':    {en:'Total Claims',fr:'Total Réclamations',es:'Total Reclamaciones',nl:'Totale Claims',de:'Gesamtansprüche',ar:'إجمالي المطالبات'},
    'stat.approved':        {en:'Approved',fr:'Approuvées',es:'Aprobadas',nl:'Goedgekeurd',de:'Genehmigt',ar:'معتمد'},
    'stat.pending':         {en:'Pending',fr:'En Attente',es:'Pendientes',nl:'In Behandeling',de:'Ausstehend',ar:'معلق'},
    'stat.recovered':       {en:'Total Recovered',fr:'Total Récupéré',es:'Total Recuperado',nl:'Totaal Teruggevorderd',de:'Gesamt Zurückgewonnen',ar:'إجمالي المسترد'},
    'stat.success.rate':    {en:'Success Rate',fr:'Taux de Réussite',es:'Tasa de Éxito',nl:'Slaagpercentage',de:'Erfolgsquote',ar:'معدل النجاح'},
    'stat.avg.time':        {en:'Avg. Processing Time',fr:'Temps Moyen de Traitement',es:'Tiempo Promedio',nl:'Gem. Verwerkingstijd',de:'Durchschn. Bearbeitungszeit',ar:'متوسط وقت المعالجة'},
    'stat.new.customers':   {en:'New Customers',fr:'Nouveaux Clients',es:'Nuevos Clientes',nl:'Nieuwe Klanten',de:'Neue Kunden',ar:'عملاء جدد'},
    'stat.revenue':         {en:'Revenue',fr:'Revenus',es:'Ingresos',nl:'Omzet',de:'Einnahmen',ar:'الإيرادات'},
    'stat.vs.last.month':   {en:'vs last month',fr:'vs mois dernier',es:'vs mes anterior',nl:'vs vorige maand',de:'vs letzten Monat',ar:'مقارنة الشهر الماضي'},
    'stat.days':            {en:'days',fr:'jours',es:'días',nl:'dagen',de:'Tage',ar:'أيام'},

    /* ── Admin Table headers ─────────────────────── */
    'tbl.id':             {en:'ID',fr:'ID',es:'ID',nl:'ID',de:'ID',ar:'المعرف'},
    'tbl.customer':       {en:'Customer',fr:'Client',es:'Cliente',nl:'Klant',de:'Kunde',ar:'العميل'},
    'tbl.status':         {en:'Status',fr:'Statut',es:'Estado',nl:'Status',de:'Status',ar:'الحالة'},
    'tbl.amount':         {en:'Amount',fr:'Montant',es:'Monto',nl:'Bedrag',de:'Betrag',ar:'المبلغ'},
    'tbl.date':           {en:'Date',fr:'Date',es:'Fecha',nl:'Datum',de:'Datum',ar:'التاريخ'},
    'tbl.type':           {en:'Type',fr:'Type',es:'Tipo',nl:'Type',de:'Typ',ar:'النوع'},
    'tbl.actions':        {en:'Actions',fr:'Actions',es:'Acciones',nl:'Acties',de:'Aktionen',ar:'الإجراءات'},
    'tbl.email':          {en:'Email',fr:'Email',es:'Email',nl:'E-mail',de:'E-Mail',ar:'البريد الإلكتروني'},
    'tbl.name':           {en:'Name',fr:'Nom',es:'Nombre',nl:'Naam',de:'Name',ar:'الاسم'},
    'tbl.phone':          {en:'Phone',fr:'Téléphone',es:'Teléfono',nl:'Telefoon',de:'Telefon',ar:'الهاتف'},
    'tbl.country':        {en:'Country',fr:'Pays',es:'País',nl:'Land',de:'Land',ar:'البلد'},
    'tbl.merchant':       {en:'Merchant',fr:'Marchand',es:'Comerciante',nl:'Handelaar',de:'Händler',ar:'التاجر'},

    /* ── Admin Status labels ─────────────────────── */
    'status.approved':    {en:'Approved',fr:'Approuvé',es:'Aprobado',nl:'Goedgekeurd',de:'Genehmigt',ar:'معتمد'},
    'status.pending':     {en:'Pending',fr:'En Attente',es:'Pendiente',nl:'In Behandeling',de:'Ausstehend',ar:'معلق'},
    'status.rejected':    {en:'Rejected',fr:'Rejeté',es:'Rechazado',nl:'Afgewezen',de:'Abgelehnt',ar:'مرفوض'},
    'status.processing':  {en:'Processing',fr:'En Cours',es:'Procesando',nl:'Verwerking',de:'In Bearbeitung',ar:'قيد المعالجة'},
    'status.completed':   {en:'Completed',fr:'Terminé',es:'Completado',nl:'Voltooid',de:'Abgeschlossen',ar:'مكتمل'},
    'status.active':      {en:'Active',fr:'Actif',es:'Activo',nl:'Actief',de:'Aktiv',ar:'نشط'},
    'status.inactive':    {en:'Inactive',fr:'Inactif',es:'Inactivo',nl:'Inactief',de:'Inaktiv',ar:'غير نشط'},

    /* ── Admin Chart labels ──────────────────────── */
    'chart.claims.overview':     {en:'Claims Overview',fr:'Aperçu des Réclamations',es:'Resumen de Reclamaciones',nl:'Claims Overzicht',de:'Ansprüche Übersicht',ar:'نظرة عامة على المطالبات'},
    'chart.monthly.recovery':    {en:'Monthly Recovery',fr:'Récupération Mensuelle',es:'Recuperación Mensual',nl:'Maandelijks Herstel',de:'Monatliche Rückgewinnung',ar:'الاسترداد الشهري'},
    'chart.claim.distribution':  {en:'Claim Distribution',fr:'Distribution des Réclamations',es:'Distribución de Reclamaciones',nl:'Claims Verdeling',de:'Anspruchsverteilung',ar:'توزيع المطالبات'},
    'chart.performance':         {en:'Performance Metrics',fr:'Métriques de Performance',es:'Métricas de Rendimiento',nl:'Prestatiestatistieken',de:'Leistungsmetriken',ar:'مقاييس الأداء'},
    'chart.approved':            {en:'Approved',fr:'Approuvées',es:'Aprobadas',nl:'Goedgekeurd',de:'Genehmigt',ar:'معتمدة'},
    'chart.pending':             {en:'Pending',fr:'En Attente',es:'Pendientes',nl:'In Behandeling',de:'Ausstehend',ar:'معلقة'},
    'chart.rejected':            {en:'Rejected',fr:'Rejetées',es:'Rechazadas',nl:'Afgewezen',de:'Abgelehnt',ar:'مرفوضة'},
    'chart.total':               {en:'Total',fr:'Total',es:'Total',nl:'Totaal',de:'Gesamt',ar:'المجموع'},

    /* ── Admin sections ──────────────────────────── */
    'admin.recent.claims':    {en:'Recent Claims',fr:'Réclamations Récentes',es:'Reclamaciones Recientes',nl:'Recente Claims',de:'Aktuelle Ansprüche',ar:'المطالبات الأخيرة'},
    'admin.quick.actions':    {en:'Quick Actions',fr:'Actions Rapides',es:'Acciones Rápidas',nl:'Snelle Acties',de:'Schnellaktionen',ar:'إجراءات سريعة'},
    'admin.live':             {en:'LIVE',fr:'EN DIRECT',es:'EN VIVO',nl:'LIVE',de:'LIVE',ar:'مباشر'},
    'admin.notifications':    {en:'Notifications',fr:'Notifications',es:'Notificaciones',nl:'Meldingen',de:'Benachrichtigungen',ar:'الإشعارات'},
    'admin.search.placeholder':{en:'Search claims, customers...',fr:'Rechercher réclamations, clients...',es:'Buscar reclamaciones, clientes...',nl:'Zoek claims, klanten...',de:'Ansprüche, Kunden suchen...',ar:'البحث عن مطالبات، عملاء...'},
    'admin.no.data':          {en:'No data available',fr:'Aucune donnée disponible',es:'No hay datos disponibles',nl:'Geen gegevens beschikbaar',de:'Keine Daten verfügbar',ar:'لا توجد بيانات'},
    'admin.showing':          {en:'Showing',fr:'Affichage',es:'Mostrando',nl:'Weergeven',de:'Anzeigen',ar:'عرض'},
    'admin.of':               {en:'of',fr:'de',es:'de',nl:'van',de:'von',ar:'من'},
    'admin.user.management':  {en:'User Management',fr:'Gestion des Utilisateurs',es:'Gestión de Usuarios',nl:'Gebruikersbeheer',de:'Benutzerverwaltung',ar:'إدارة المستخدمين'},
    'admin.general.settings': {en:'General Settings',fr:'Paramètres Généraux',es:'Configuración General',nl:'Algemene Instellingen',de:'Allgemeine Einstellungen',ar:'الإعدادات العامة'},
    'admin.email.settings':   {en:'Email Settings',fr:'Paramètres Email',es:'Configuración de Email',nl:'E-mailinstellingen',de:'E-Mail-Einstellungen',ar:'إعدادات البريد'},
    'admin.security':         {en:'Security',fr:'Sécurité',es:'Seguridad',nl:'Beveiliging',de:'Sicherheit',ar:'الأمان'},

    /* ── Notifications / Messages ────────────────── */
    'msg.success.saved':      {en:'Changes saved successfully!',fr:'Modifications enregistrées !',es:'¡Cambios guardados!',nl:'Wijzigingen succesvol opgeslagen!',de:'Änderungen erfolgreich gespeichert!',ar:'تم حفظ التغييرات بنجاح!'},
    'msg.success.submitted':  {en:'Claim submitted successfully!',fr:'Réclamation soumise !',es:'¡Reclamo enviado!',nl:'Claim succesvol ingediend!',de:'Anspruch erfolgreich eingereicht!',ar:'تم تقديم المطالبة بنجاح!'},
    'msg.error.generic':      {en:'Something went wrong. Please try again.',fr:'Quelque chose a mal tourné. Veuillez réessayer.',es:'Algo salió mal. Por favor inténtelo de nuevo.',nl:'Er is iets misgegaan. Probeer het opnieuw.',de:'Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.',ar:'حدث خطأ ما. يرجى المحاولة مجدداً.'},
    'msg.loading':            {en:'Loading...',fr:'Chargement...',es:'Cargando...',nl:'Laden...',de:'Laden...',ar:'جارٍ التحميل...'},
    'msg.pdf.success':        {en:'PDF downloaded successfully!',fr:'PDF téléchargé avec succès !',es:'¡PDF descargado exitosamente!',nl:'PDF succesvol gedownload!',de:'PDF erfolgreich heruntergeladen!',ar:'تم تنزيل PDF بنجاح!'},
    'msg.confirm.logout':     {en:'Are you sure you want to log out?',fr:'Êtes-vous sûr de vouloir vous déconnecter ?',es:'¿Estás seguro de que quieres cerrar sesión?',nl:'Weet u zeker dat u wilt uitloggen?',de:'Sind Sie sicher, dass Sie sich abmelden möchten?',ar:'هل أنت متأكد أنك تريد تسجيل الخروج؟'},

    /* ── Contact page ────────────────────────────── */
    'contact.title':          {en:'Get in Touch',fr:'Contactez-nous',es:'Póngase en Contacto',nl:'Neem Contact Op',de:'Kontakt aufnehmen',ar:'تواصل معنا'},
    'contact.desc':           {en:'Have a question or need help? Our team is ready to assist you.',fr:'Une question ? Notre équipe est prête à vous aider.',es:'¿Tiene una pregunta? Nuestro equipo está listo para ayudarle.',nl:'Heeft u een vraag? Ons team staat klaar om u te helpen.',de:'Eine Frage? Unser Team hilft Ihnen gerne.',ar:'هل لديك سؤال؟ فريقنا مستعد لمساعدتك.'},
    'contact.channels':       {en:'Choose the most appropriate channel based on your enquiry type',fr:'Choisissez le canal le plus approprié',es:'Elija el canal más apropiado',nl:'Kies het meest geschikte kanaal op basis van uw aanvraagtype',de:'Wählen Sie den geeignetsten Kanal',ar:'اختر القناة الأنسب بناءً على نوع استفسارك'},
    'contact.send.message':   {en:'Send Us a Message',fr:'Envoyez-nous un Message',es:'Envíenos un Mensaje',nl:'Stuur Ons een Bericht',de:'Schicken Sie uns eine Nachricht',ar:'أرسل لنا رسالة'},
    'contact.info':           {en:'Contact Information',fr:'Informations de Contact',es:'Información de Contacto',nl:'Contactinformatie',de:'Kontaktinformationen',ar:'معلومات الاتصال'},
    'contact.quick.answer':   {en:'Looking for a Quick Answer?',fr:'Cherchez-vous une Réponse Rapide ?',es:'¿Busca una Respuesta Rápida?',nl:'Op zoek naar een Snel Antwoord?',de:'Suchen Sie eine schnelle Antwort?',ar:'هل تبحث عن إجابة سريعة؟'},

    /* ── Language selector ───────────────────────── */
    'lang.label':             {en:'Language',fr:'Langue',es:'Idioma',nl:'Taal',de:'Sprache',ar:'اللغة'},

    /* ── Claim track page ────────────────────────── */
    'track.enter.id':         {en:'Enter your Claim ID to track your refund status',fr:'Entrez votre ID de Réclamation pour suivre votre remboursement',es:'Ingrese su ID de Reclamo para rastrear su reembolso',nl:'Voer uw Claim-ID in om uw terugbetalingsstatus te volgen',de:'Geben Sie Ihre Anspruchs-ID ein, um Ihren Status zu verfolgen',ar:'أدخل معرف مطالبتك لتتبع حالة استردادك'},
    'track.title':            {en:'Track Your Claim',fr:'Suivre votre Réclamation',es:'Rastrear su Reclamo',nl:'Uw Claim Volgen',de:'Ihren Anspruch verfolgen',ar:'تتبع مطالبتك'},

    /* ── Pricing ─────────────────────────────────── */
    'pricing.title':          {en:'Simple, Transparent Pricing',fr:'Tarification Simple et Transparente',es:'Precios Simples y Transparentes',nl:'Eenvoudige, Transparante Prijzen',de:'Einfache, Transparente Preise',ar:'تسعير بسيط وشفاف'},
    'pricing.desc':           {en:'No hidden fees. Pay only when we succeed.',fr:'Pas de frais cachés. Payez uniquement en cas de succès.',es:'Sin cargos ocultos. Pague solo cuando tengamos éxito.',nl:'Geen verborgen kosten. Betaal alleen bij succes.',de:'Keine versteckten Gebühren. Zahlen Sie nur bei Erfolg.',ar:'لا رسوم خفية. ادفع فقط عند النجاح.'},
    'pricing.per.claim':      {en:'per claim',fr:'par réclamation',es:'por reclamo',nl:'per claim',de:'pro Anspruch',ar:'لكل مطالبة'},
    'pricing.most.popular':   {en:'Most Popular',fr:'Le Plus Populaire',es:'Más Popular',nl:'Meest Populair',de:'Am Beliebtesten',ar:'الأكثر شعبية'},
    'pricing.get.started':    {en:'Get Started',fr:'Commencer',es:'Empezar',nl:'Aan de Slag',de:'Loslegen',ar:'ابدأ الآن'},

    /* ── About ───────────────────────────────────── */
    'about.title':            {en:'About Us',fr:'À propos de Nous',es:'Sobre Nosotros',nl:'Over Ons',de:'Über Uns',ar:'من نحن'},
    'about.mission':          {en:'Our Mission',fr:'Notre Mission',es:'Nuestra Misión',nl:'Onze Missie',de:'Unsere Mission',ar:'مهمتنا'},
    'about.team':             {en:'Our Team',fr:'Notre Équipe',es:'Nuestro Equipo',nl:'Ons Team',de:'Unser Team',ar:'فريقنا'},
    'about.values':           {en:'Our Values',fr:'Nos Valeurs',es:'Nuestros Valores',nl:'Onze Waarden',de:'Unsere Werte',ar:'قيمنا'},

    /* ── Additional / missing keys ───────────────── */
    'footer.cookie':          {en:'Cookie Policy',fr:'Politique de Cookies',es:'Política de Cookies',nl:'Cookiebeleid',de:'Cookie-Richtlinie',ar:'سياسة الكوكيز'},
    'footer.newsletter.title':{en:'Subscribe to our newsletter',fr:'Abonnez-vous à notre newsletter',es:'Suscríbase à notre newsletter',nl:'Abonneer op onze nieuwsbrief',de:'Newsletter abonnieren',ar:'اشترك في نشرتنا'},
    'footer.newsletter.desc': {en:'Get updates on refund recovery tips and industry news.',fr:'Recevez des conseils sur la récupération.',es:'Reciba consejos sobre recuperación.',nl:'Ontvang updates over terugbetalingstips.',de:'Erhalten Sie Erstattungstipps.',ar:'احصل على تحديثات الاسترداد.'},
    'btn.back':               {en:'Back',fr:'Retour',es:'Volver',nl:'Terug',de:'Zurück',ar:'رجوع'},
    'about.established':      {en:'Established',fr:'Fondée',es:'Establecida',nl:'Opgericht',de:'Gegründet',ar:'تأسست'},
    'section.how.title':      {en:'How It Works',fr:'Comment ça Marche',es:'Cómo Funciona',nl:'Hoe Het Werkt',de:'So Funktioniert Es',ar:'كيف يعمل'},
    'toast.subscribed':       {en:'Subscribed successfully!',fr:'Abonné avec succès !',es:'¡Suscrito exitosamente!',nl:'Succesvol geabonneerd!',de:'Erfolgreich abonniert!',ar:'تم الاشتراك بنجاح!'},
    'valid.email':            {en:'Please enter a valid email address.',fr:'Veuillez entrer une adresse email valide.',es:'Por favor ingrese un correo válido.',nl:'Voer een geldig e-mailadres in.',de:'Bitte geben Sie eine gültige E-Mail-Adresse ein.',ar:'يرجى إدخال بريد إلكتروني صالح.'},
    'stat.processing.time':   {en:'15 days avg',fr:'15 jours moy.',es:'15 días prom.',nl:'15 dagen gem.',de:'15 Tage Ø',ar:'١٥ يوماً متوسط'},
  };

  const STORAGE_KEY = 'cr-language';
  let currentLang = localStorage.getItem(STORAGE_KEY) || 'en';

  // ── Translate a single key ──────────────────────────────────────────
  function t(key, lang) {
    const l = lang || currentLang;
    const entry = T[key];
    if (!entry) return key; // fallback to key itself
    return entry[l] || entry['en'] || key;
  }

  // ── RTL / lang attribute ─────────────────────────────────────────────
  function applyDir(lang) {
    const dir = LANGUAGES.find(l => l.code === lang)?.dir || 'ltr';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', lang);
  }

  // ── Translate all data-i18n elements ────────────────────────────────
  function translateDOM(lang) {
    // Text content: data-i18n="key"
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      const translated = T[key] ? (T[key][lang] || T[key]['en'] || key) : key;
      el.textContent = translated;
    });

    // Placeholders: data-i18n-placeholder="key"
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = t(el.dataset.i18nPlaceholder, lang);
    });

    // Aria-labels: data-i18n-aria="key"
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      el.setAttribute('aria-label', t(el.dataset.i18nAria, lang));
    });

    // Title attributes: data-i18n-title="key"
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      el.setAttribute('title', t(el.dataset.i18nTitle, lang));
    });

    // HTML content: data-i18n-html="key"
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.dataset.i18nHtml;
      const translated = T[key] ? (T[key][lang] || T[key]['en'] || key) : key;
      el.innerHTML = translated;
    });
  }

  // ── Update language selector UI ──────────────────────────────────────
  function updateSelectorUI(lang) {
    document.querySelectorAll('.lang-option').forEach(opt => {
      const isActive = opt.dataset.lang === lang;
      opt.classList.toggle('active', isActive);
      opt.setAttribute('aria-selected', isActive);
    });
    const labelEl = document.getElementById('lang-current-label');
    if (labelEl) {
      const langObj = LANGUAGES.find(ll => ll.code === lang);
      if (langObj) labelEl.textContent = langObj.label;
    }
  }

  // ── Full page translation ────────────────────────────────────────────
  function translatePage(lang) {
    translateDOM(lang);
    updateSelectorUI(lang);
    // Dispatch event so pages can re-render dynamic content
    document.dispatchEvent(new CustomEvent('cr:languagechange', { detail: { lang, t: (key) => t(key, lang) } }));
  }

  // ── Set & persist language ───────────────────────────────────────────
  function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);
    applyDir(lang);
    closeLangDropdown();
    translatePage(lang);
  }

  // ── Dropdown helpers ─────────────────────────────────────────────────
  function closeLangDropdown() {
    document.getElementById('lang-dropdown')?.classList.remove('open');
  }
  function toggleLangDropdown() {
    document.getElementById('lang-dropdown')?.classList.toggle('open');
  }

  // ── Build selector HTML ──────────────────────────────────────────────
  function buildSelector() {
    const globeSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
    const chevronSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="lang-chevron" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`;
    const checkSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
    const currentLangObj = LANGUAGES.find(ll => ll.code === currentLang) || LANGUAGES[0];
    return `
      <div class="lang-selector" id="lang-selector" role="combobox" aria-label="${t('lang.label')}">
        <button class="lang-trigger" id="lang-trigger" onclick="I18n.toggleLangDropdown()" aria-haspopup="listbox" aria-controls="lang-dropdown">
          ${globeSVG}
          <span class="lang-current-label" id="lang-current-label">${currentLangObj.label}</span>
          ${chevronSVG}
        </button>
        <div class="lang-dropdown" id="lang-dropdown" role="listbox">
          <div class="lang-dropdown-header">${t('lang.label')}</div>
          <div class="lang-options">
            ${LANGUAGES.map(lang => `
              <button class="lang-option${lang.code === currentLang ? ' active' : ''}"
                      data-lang="${lang.code}" role="option"
                      aria-selected="${lang.code === currentLang}"
                      onclick="I18n.setLanguage('${lang.code}')">
                <span class="lang-flag">${lang.flag}</span>
                <span class="lang-option-label">${lang.label}</span>
                <span class="lang-option-check">${checkSVG}</span>
              </button>`).join('')}
          </div>
        </div>
      </div>`;
  }

  // ── Inject selector into page ────────────────────────────────────────
  function injectSelector() {
    const navActions = document.querySelectorAll('.nav-actions');
    if (navActions.length) {
      navActions.forEach(nav => {
        if (nav.querySelector('.lang-selector')) return;
        const toggle = nav.querySelector('.theme-toggle');
        if (toggle) toggle.insertAdjacentHTML('beforebegin', buildSelector());
        else nav.insertAdjacentHTML('afterbegin', buildSelector());
      });
    } else {
      const topbarRight = document.querySelector('.topbar-right');
      if (topbarRight && !topbarRight.querySelector('.lang-selector')) {
        topbarRight.insertAdjacentHTML('afterbegin', buildSelector());
      }
    }

    document.addEventListener('click', e => {
      if (!e.target.closest('.lang-selector')) closeLangDropdown();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeLangDropdown();
    });
  }

  // ── Init ─────────────────────────────────────────────────────────────
  function init() {
    injectSelector();
    applyDir(currentLang);
    translatePage(currentLang);
  }

  return {
    init, setLanguage, toggleLangDropdown, closeLangDropdown,
    t, currentLang: () => currentLang, languages: LANGUAGES,
    translatePage
  };

})();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => I18n.init());
} else {
  I18n.init();
}
