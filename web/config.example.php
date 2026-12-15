<?php
// Copiare come config.php. Proteggere l'intera installazione via hosting auth.
return [
 'enabled'=>false, // true solo dopo verifica autorizzazione e protezione hosting
 'private_dir'=>'', // percorso assoluto esistente, privato, fuori da ogni webroot
 'persist_catalogs'=>false, // true solo se caching autorizzato
 'experimental'=>false, // P2: contratti individuati, non collaudati live
];
