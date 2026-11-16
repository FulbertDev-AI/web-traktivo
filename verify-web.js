const fs = require('fs');
const path = require('path');

// Liste blanche exacte des fichiers attendus pour le MVP web (Next.js)
const EXPECTED_FILES = [
    'package.json',
    'next.config.js',
    'src/app/layout.tsx',
    'src/app/page.tsx',
    'src/app/login/page.tsx',
    'src/app/users/page.tsx',
    'src/app/machines/page.tsx',
    'src/app/requests/page.tsx',
    'src/app/orders/page.tsx',
    'src/app/disputes/page.tsx',
    'src/lib/api.ts',
    'src/lib/auth.ts',
    'src/styles/globals.css'
];

// Fichiers/dossiers à ignorer absolument lors du nettoyage
const IGNORE_LIST = ['node_modules', '.git', 'package-lock.json', '.next', 'public'];

const rootDir = __dirname;

function verifyAndCleanWeb() {
    console.log('🔍 Analyse de la structure du dossier web...\n');

    let createdCount = 0;
    let deletedCount = 0;

    // 1. Vérifier et créer les fichiers manquants
    EXPECTED_FILES.forEach(filePath => {
        const fullPath = path.join(rootDir, filePath);
        const dirName = path.dirname(fullPath);

        if (!fs.existsSync(dirName)) {
            fs.mkdirSync(dirName, { recursive: true });
        }

        if (!fs.existsSync(fullPath)) {
            // Contenu minimal selon l'extension (.ts ou .tsx ou .js)
            const defaultContent = filePath.endsWith('.css')
                ? '/* Styles globaux */\n'
                : '// Fichier généré automatiquement pour l\'admin web Traktivo\n';

            fs.writeFileSync(fullPath, defaultContent);
            console.log(`➕ Créé : ${filePath}`);
            createdCount++;
        } else {
            console.log(`✔️  Présent : ${filePath}`);
        }
    });

    // 2. Fonction récursive pour nettoyer les fichiers superflus
    function cleanDirectory(currentDir) {
        const entries = fs.readdirSync(currentDir, { withFileTypes: true });

        entries.forEach(entry => {
            const relativePath = path.relative(rootDir, path.join(currentDir, entry.name));

            if (IGNORE_LIST.some(ignored => relativePath.startsWith(ignored))) {
                return;
            }

            const fullPath = path.join(currentDir, entry.name);

            if (entry.isDirectory()) {
                cleanDirectory(fullPath);
                if (fs.readdirSync(fullPath).length === 0) {
                    fs.rmdirSync(fullPath);
                    console.log(`🗑️  Dossier vide supprimé : ${relativePath}`);
                }
            } else {
                const normalizedRelative = relativePath.replace(/\\/g, '/');

                if (!EXPECTED_FILES.includes(normalizedRelative) && entry.name !== 'verify-web.js') {
                    fs.unlinkSync(fullPath);
                    console.log(`❌ Supprimé (superflu) : ${normalizedRelative}`);
                    deletedCount++;
                }
            }
        });
    }

    console.log('\n🧹 Nettoyage des fichiers superflus du web...');
    cleanDirectory(rootDir);

    console.log('\n----------------------------------------');
    console.log(`✨ Bilan Web : ${createdCount} fichiers créés, ${deletedCount} fichiers superflus supprimés.`);
    console.log('----------------------------------------\n');
}

verifyAndCleanWeb();