# Parcours d'onboarding — développeur full-stack .NET / React

> Présentation de Tech Lead. Progression du navigateur vers la production, par petites étapes. Les exemples BFF sont des modèles d'apprentissage : **aucun BFF n'existe encore dans EFTS**.

## À la fin de ce parcours

Vous devez pouvoir suivre une interaction de l'interface au serveur, savoir où placer chaque responsabilité, écrire un test au bon niveau et diagnostiquer un incident sans supposer que le problème vient de React.

## 0. Lire l'état réel du dépôt

Le front office est une application React 19 + TypeScript + Vite, avec Paraglide pour les textes en anglais, français et espagnol. La page d'accueil utilise des ancres (`#services`, `#contact`) et affiche que le formulaire de contact n'est pas disponible. Elle n'envoie aucune donnée.

`EFTS.WEB.slnx` référence actuellement le projet React `.esproj`; il n'y a pas de projet BFF .NET dans la solution. Le BFF ci-dessous est donc une étape future, pas une API déjà exécutable. Le détail de l'architecture est dans [architecture.md](./architecture.md).

## 1. Le modèle mental : qui fait quoi ?

- **React** présente l'interface, réagit aux actions et gère l'état visible.
- **HTTP** transporte des requêtes et des réponses entre le navigateur et le serveur.
- **Le BFF** (Backend For Frontend) expose une API adaptée à cette interface, valide les entrées et orchestre les opérations côté serveur.
- **Les services/intégrations** réalisent les opérations métier ou communiquent avec les fournisseurs.

```mermaid
flowchart LR
  U[Utilisateur] --> B[Navigateur]
  B --> R[Application React]
  R -->|HTML, CSS, JS| H[Hébergement web]
  R -. HTTPS API, plus tard .-> F[ASP.NET Core BFF]
  F --> A[Services applicatifs]
  A --> I[Base de données, courriel, CAPTCHA]
```

Le navigateur est un environnement contrôlé par l'utilisateur. Tout ce qu'il envoie doit être considéré comme non fiable. Les secrets, clés privées et vérifications CAPTCHA restent côté serveur.

## 2. React : construire l'écran

### Composants, props et état

Un composant reçoit des **props** (ses entrées) et retourne une description de l'interface. L'état local représente une interaction qui peut changer, comme l'ouverture du menu.

```tsx
type SectionTitleProps = { title: string };

function SectionTitle({ title }: SectionTitleProps) {
  return <h2>{title}</h2>;
}
```

- Garder les composants petits, typés et réutilisables; utiliser une composition explicite.
- Une seule source de vérité pour une donnée; calculer les valeurs dérivées plutôt que dupliquer l'état.
- Utiliser un hook pour réutiliser un comportement d'interface, pas pour masquer une API confuse.
- Ne pas ajouter `useEffect` à chaque besoin : un effet sert à synchroniser React avec un système externe.
- Garder les appels réseau dans un service/hook de fonctionnalité, pas dans un bouton générique.

Dans cette application, les libellés de navigation viennent de Paraglide, et la navigation est constituée de liens d'ancrage natifs. Les sources de traduction sont dans `apps/frontoffice_lp.web.react/messages/`; `src/paraglide/` est généré.

### États visibles d'une fonctionnalité

Pour une fonctionnalité asynchrone future, représenter explicitement les états : `idle`, `loading`, `success`, `empty` et `error`. Désactiver le bouton pendant l'envoi, empêcher le double clic, conserver les valeurs utiles en cas d'erreur et annoncer le résultat aux technologies d'assistance.

## 3. TypeScript, modèles et contrat HTTP

Un modèle de formulaire décrit l'entrée de l'interface. Un **DTO** (Data Transfer Object) décrit le contrat transporté par HTTP. Ils peuvent se ressembler, mais ne sont pas automatiquement le même objet : le DTO peut inclure des champs techniques (par exemple un jeton CAPTCHA) absents des valeurs éditables du formulaire.

```ts
type ContactFormValues = {
  name: string;
  email: string;
  message: string;
};

// Contrat futur seulement : le formulaire et le BFF ne sont pas disponibles.
type CreateContactRequest = ContactFormValues & {
  captchaToken: string;
};
```

TypeScript vérifie la cohérence au développement; il ne valide pas les données reçues à l'exécution. Le BFF doit donc valider chaque champ indépendamment.

### HTTP en bref

| Code | Sens usuel |
| --- | --- |
| `200` | Opération réussie avec une réponse |
| `201` | Ressource créée |
| `202` | Demande acceptée pour traitement asynchrone |
| `400` | Requête invalide |
| `401` / `403` | Non authentifié / non autorisé |
| `429` | Limite de requêtes atteinte |
| `5xx` | Erreur côté serveur ou dépendance |

Une requête `GET` lit une ressource; un `POST` demande une opération. Les erreurs doivent avoir un format stable, par exemple `ProblemDetails`, sans stack trace ni diagnostic interne.

## 4. Le BFF .NET : frontière de confiance future

Le BFF adapte le contrat de l'interface, contrôle les entrées et orchestre les services. Il ne doit pas devenir un gros contrôleur contenant toute la logique métier.

```mermaid
flowchart TB
  E[Endpoint ASP.NET Core] --> V[Validation et limites]
  V --> U[Service applicatif / cas d'usage]
  U --> D[Domaine si règles métier]
  U --> P[Ports / interfaces]
  P --> X[Infrastructure : courriel, CAPTCHA, stockage]
```

Ordre de traitement recommandé pour un futur `POST /api/v1/contact` :

1. Appliquer les limites de taille et de fréquence.
2. Valider les champs côté serveur.
3. Vérifier le CAPTCHA **du serveur vers le fournisseur**, avec le secret côté serveur.
4. Appeler le service applicatif, puis retourner une réponse minimale (souvent `202` si mise en file).

```csharp
// Exemple conceptuel : types et services à créer avec le futur projet BFF.
app.MapPost("/api/v1/contact", async (
    CreateContactRequest request,
    IContactValidator validator,
    ICaptchaVerifier captcha,
    IContactService contacts,
    CancellationToken cancellationToken) =>
{
    var errors = await validator.ValidateAsync(request, cancellationToken);
    if (errors.Count > 0)
        return Results.ValidationProblem(errors);

    if (!await captcha.VerifyAsync(request.CaptchaToken, cancellationToken))
        return Results.Problem(
            title: "captcha_failed",
            statusCode: StatusCodes.Status400BadRequest);

    await contacts.CreateAsync(request, cancellationToken);
    return Results.Accepted();
}).RequireRateLimiting("public-contact");
```

En .NET, privilégier l'injection de dépendances, `async`/`await` avec `CancellationToken`, options fortement typées pour la configuration, et réponses explicites. Garder les secrets dans le gestionnaire de secrets local ou le coffre de secrets de l'environnement, jamais dans le dépôt.

## 5. Sécurité : responsabilités non négociables

- La validation cliente améliore l'expérience; la validation serveur protège le système.
- Ne jamais exposer une clé BFF, une clé CAPTCHA secrète ou un identifiant fournisseur dans React ou dans une variable `VITE_*`.
- CAPTCHA ne remplace ni validation, ni limitation de débit, ni protection contre les doublons.
- CORS n'est pas un mécanisme d'authentification. Pour les opérations utilisant des cookies, prévoir la protection CSRF appropriée.
- Pour l'authentification future : cookies `Secure`, `HttpOnly`, `SameSite` adaptés et autorisation côté serveur sur chaque opération.
- Éviter le rendu HTML brut; encoder le contenu et limiter les destinations de redirection.
- Ne pas enregistrer le contenu des messages, les jetons CAPTCHA, les secrets ou les données personnelles non nécessaires dans les logs.
- Utiliser HTTPS, des délais d'attente et des réponses d'erreur qui ne révèlent pas les détails internes.

Pour ce premier incrément, la meilleure défense est aussi la plus simple : **aucun formulaire et aucune requête de contact ne sont actifs**.

## 6. Accessibilité et tests

### Accessibilité

Construire d'abord avec HTML sémantique : liens pour naviguer, boutons pour agir, labels reliés aux champs, titres hiérarchisés, focus visible, menus utilisables au clavier. Annoncer les états de chargement et les erreurs; vérifier le contraste, le reflow mobile et `prefers-reduced-motion`. Viser WCAG 2.2 AA avec vérifications manuelles, pas uniquement un score automatisé.

### Pyramide de tests

```mermaid
flowchart TB
  E2E["Peu de tests navigateur : parcours complet"] --> I["Tests d'intégration : React + API simulée / BFF"]
  I --> U["Nombreux tests unitaires : fonctions, composants, services"]
```

- **React/Vitest + Testing Library** : comportement observable, rôles accessibles, clics et états.
- **.NET unit tests** : règles et services applicatifs avec dépendances simulées.
- **.NET intégration** : pipeline HTTP, validation, autorisation et `ProblemDetails`.
- **E2E** : quelques parcours représentatifs dans un environnement contrôlé.
- Ne jamais appeler un vrai fournisseur CAPTCHA ou courriel dans un test automatisé.

Les tests actuels du frontend vérifient les ancres, le menu responsive et le message « contact indisponible ». Quand le BFF existera, ajouter les tests de rejet, de limite de débit, de CAPTCHA invalide et de succès.

## 7. Diagnostiquer : suivre une frontière à la fois

```mermaid
flowchart TD
  S[Reproduire le problème] --> Q{Une requête API est-elle attendue ?}
  Q -->|Non, page statique| C[Inspecter DOM, styles, console et locale]
  Q -->|Oui| N[Onglet Réseau : URL, méthode, payload, statut]
  N -->|Aucune requête| R[État React, handler, validation cliente]
  N -->|4xx| V[Contrat, validation, identité, limites]
  N -->|5xx ou timeout| L[Logs BFF corrélés, dépendances, délais]
  L -->|Erreur fournisseur| I[Configuration et disponibilité intégration]
  C --> T[Créer un test qui reproduit]
  R --> T
  V --> T
  I --> T
```

| Symptôme | Premier endroit à vérifier |
| --- | --- |
| Mauvais texte ou mauvaise langue | Locale active, message source Paraglide, attribut `lang` |
| Lien qui ne mène nulle part | `href`, identifiant de section, console et comportement mobile |
| Aucun changement à l'écran | État React, props, handler, erreurs console |
| API non appelée | Handler, validation, URL relative, onglet Réseau |
| `400` | Payload et erreurs de champs; comparer au DTO |
| `401` / `403` | Session, cookie, autorisation, politique côté serveur |
| `429` | Limite de débit et comportement d'attente/reprise |
| `5xx` / timeout | Logs BFF avec identifiant de corrélation, puis service/dépendance |
| Problème seulement en production | Variables d'environnement, proxy, HTTPS, CSP, routes/hébergement |

### Routine de diagnostic

1. Reproduire avec URL, locale, viewport et étapes exactes.
2. Déterminer si le comportement est attendu. Le formulaire de contact actuel ne doit générer aucune requête.
3. Séparer console/DOM, réseau, BFF et fournisseur; noter le statut et l'heure.
4. Corriger la couche propriétaire du problème, pas un symptôme dans une autre couche.
5. Ajouter un test de non-régression, puis retester les états voisins.

## 8. Docker, Kubernetes et Azure : aller en production

Cette section présente une architecture d'entreprise possible, **pas une infrastructure déjà choisie ou déployée pour EFTS**. Kubernetes n'est pas une étape obligatoire : choisir le service le plus simple qui satisfait les exigences d'exploitation, de sécurité, de disponibilité et de conformité.

### Conteneuriser sans embarquer l'environnement de développement

Une image Docker est un artefact versionné et immuable contenant l'application et son runtime. Un conteneur est une instance de cette image. Pour le futur BFF .NET, privilégier un build multi-stage : compiler/publier avec le SDK, puis copier uniquement les artefacts nécessaires dans une image runtime minimale.

- Un conteneur doit être **stateless** : ne pas y conserver les données métier ou les fichiers durables; utiliser une base ou un stockage adapté.
- Ne pas copier de secrets, fichiers `.env`, certificats privés ou données personnelles dans l'image. Injecter la configuration au déploiement.
- Exécuter avec un utilisateur non privilégié, une image de base maintenue et une version contrôlée; mettre à jour et analyser les images.
- Épingler et déployer l'image par digest en production pour savoir précisément quel artefact tourne. Publier idéalement un SBOM et vérifier les vulnérabilités avant promotion.
- Le frontend actuel est un site statique : un hébergement statique/CDN peut être plus simple et moins coûteux qu'un conteneur. Le BFF, s'il est créé, est un candidat naturel au conteneur.

### Les objets Kubernetes à comprendre

| Objet | Rôle |
| --- | --- |
| **Pod** | Plus petite unité exécutée; contient un ou plusieurs conteneurs étroitement liés. |
| **Deployment** | Déclare l'image et le nombre souhaité de réplicas; Kubernetes réconcilie l'état réel et gère les mises à jour progressives. |
| **Service** | Adresse DNS stable et équilibrage interne vers les pods prêts. |
| **Ingress / contrôleur** | Règles d'entrée HTTP(S) vers les services; le contrôleur réalise effectivement le routage. |
| **ConfigMap / Secret** | Configuration non secrète / sensible. Un Secret Kubernetes encodé en base64 n'est pas, à lui seul, un coffre-fort. |
| **Namespace** | Regroupement logique des ressources; ce n'est pas une frontière de sécurité suffisante à lui seul. |

Trois contrôles de santé ont des buts distincts : **startup probe** laisse démarrer une application lente, **readiness probe** décide si elle reçoit du trafic, **liveness probe** permet de redémarrer un processus bloqué. Des sondes mal réglées peuvent provoquer des redémarrages ou envoyer du trafic trop tôt.

Définir des demandes et limites CPU/mémoire, des réplicas minimum/maximum, et des règles de mise à l'échelle adaptées. L'autoscaling ne remplace ni les tests de charge ni la capacité de la base et des dépendances. Prévoir arrêt gracieux, délais d'attente et `CancellationToken` dans le BFF afin que les déploiements n'interrompent pas brutalement les requêtes.

### Exemple de flux sur Azure

Ce schéma illustre une option courante; le service d'hébergement du frontend, le point d'entrée réseau et les services de données doivent être décidés selon les exigences réelles.

```mermaid
flowchart LR
  U[Utilisateur] --> FD[Entrée HTTPS et WAF, par exemple Azure Front Door]
  FD --> FE[Frontend statique sur CDN / hébergement web]
  FD -->|/api| IC[Ingress et contrôleur AKS]
  IC --> S[Service Kubernetes]
  S --> P[Pods BFF .NET]
  P --> KV[Azure Key Vault via Entra Workload ID]
  P --> D[Services Azure privés : données, files, courriel]
  CI[CI : tests, scan, build] --> ACR[Azure Container Registry]
  ACR -->|image par digest| P
  CI --> CD[Déploiement contrôlé et vérifié]
  CD --> P
  P --> OBS[Azure Monitor / Application Insights]
```

- **Azure Container Registry (ACR)** stocke les images privées. Restreindre les accès; le cluster ne doit tirer que les images autorisées.
- **AKS** fournit Kubernetes managé, mais l'équipe reste responsable des workloads, mises à jour, politiques, réseau, capacité et surveillance. **Microsoft Entra Workload ID** fédère l'identité Kubernetes avec Microsoft Entra ID pour éviter les identifiants Azure statiques dans les pods; Key Vault fournit les secrets selon une identité et des droits minimaux.
- Pour une application conteneurisée plus simple, comparer **Azure Container Apps** ou **App Service** à AKS. Choisir AKS lorsque le besoin de contrôle, de réseau, de politiques ou de plateforme Kubernetes partagée justifie son coût opérationnel.
- Séparer les environnements et leurs identités, ressources, secrets et données. Protéger les environnements de production par approbations et droits minimaux. Ajouter chiffrement, sauvegarde/restauration et résidence des données selon les exigences de l'organisation.
- Utiliser **Infrastructure as Code** (par exemple Bicep ou Terraform) pour rendre réseau, identités, registre et cluster reproductibles et révisables.

### Livraison et sécurité de la chaîne logicielle

La CI exécute tests, analyse statique et scan des dépendances; elle construit une image étiquetée par commit, l'analyse, puis la publie dans ACR. La CD promeut **le même digest** entre environnements plutôt que de reconstruire une image différente. Utiliser des manifests/Helm/Kustomize versionnés, la revue des changements et une stratégie de retour arrière. Ne pas mettre les secrets Azure ou les kubeconfig dans le dépôt ou les artefacts CI; utiliser une fédération d'identité/OIDC et des identités à privilèges minimaux.

Pour les pods : réduire les privilèges, éviter le mode privilégié, limiter les capacités Linux, appliquer les politiques réseau et d'admission disponibles, et utiliser des images minimales maintenues. Les Network Policies doivent être accompagnées d'un moteur réseau qui les applique. Traiter les résultats de scan selon le risque et la politique de l'organisation; un scan « vert » ne prouve pas qu'une application est sûre.

### Diagnostic en production

Suivre une requête avec un identifiant de corrélation à travers le point d'entrée, le BFF et ses dépendances. Les logs structurés, métriques (taux d'erreur, latence, saturation) et traces distribuées doivent être corrélés dans Azure Monitor/Application Insights. Définir alertes et objectifs de service; ne jamais y enregistrer secrets, jetons ou contenu de contact.

```powershell
kubectl get deploy,pods,svc -n <namespace>
kubectl rollout status deployment/<nom> -n <namespace>
kubectl logs deployment/<nom> -n <namespace> --since=15m
kubectl describe pod <pod> -n <namespace>
```

Commencer par vérifier le déploiement et les événements, puis l'état `Ready`, les sondes, les limites de ressources et les logs. Ensuite vérifier ingress/DNS/TLS, dépendances, identité et accès réseau, puis les métriques et traces. `CrashLoopBackOff` est un symptôme, pas une cause. Accéder au cluster uniquement avec l'identité et les droits accordés par l'équipe; ne pas exporter ni partager des sorties contenant des informations sensibles.

## 9. Démarrer et vérifier localement

Frontend, depuis `apps/frontoffice_lp.web.react` :

```powershell
npm ci
npm run dev
npm run test -- --run
npm run typecheck
npm run build
```

`npm run lint` est actuellement bloqué par le conflit préexistant entre l'override AJV 8 et la version de chemin attendue par ESLint (`ajv/lib/refs/json-schema-draft-04.json`). Ne pas contourner en supprimant l'override de sécurité sans examiner l'arbre de dépendances; corriger le conflit de manière ciblée.

Pour le futur BFF, adapter les commandes aux chemins `.csproj` une fois le projet créé :

```powershell
dotnet restore <solution.slnx>
dotnet test <solution.slnx>
dotnet watch --project <chemin-vers-le-bff.csproj>
```

Dans le navigateur, utiliser la console pour erreurs JavaScript, l'onglet Réseau pour les requêtes/statuts et l'inspecteur pour le DOM/focus. Côté BFF, corréler les logs structurés par identifiant de requête, mesurer latence/erreurs et surveiller la santé des dépendances, sans journaliser les données de contact.

## 10. Parcours d'apprentissage incrémental

1. **Niveau 1 — interface** : modifier une section, une traduction, un lien d'ancre; vérifier clavier et mobile.
2. **Niveau 2 — React/TypeScript** : isoler un composant, typer ses props, représenter ses états et écrire un test RTL.
3. **Niveau 3 — HTTP** : lire un contrat OpenAPI, écrire un client typé, traiter chargement, erreur, annulation et reprise.
4. **Niveau 4 — .NET** : créer un endpoint minimal, DTO, validation, service injecté, `ProblemDetails` et tests d'intégration.
5. **Niveau 5 — sécurité** : ajouter limitation de débit, CAPTCHA côté serveur, secrets et tests de rejet.
6. **Niveau 6 — conteneurs** : construire et lancer localement une image multi-stage, comprendre configuration, port, utilisateur et logs.
7. **Niveau 7 — cloud et exploitation** : comprendre les bases Kubernetes, identité Azure, registre, déploiement, observabilité et diagnostic avant de modifier un cluster de production.

À chaque niveau : livrer un petit incrément vertical, tester son contrat, puis le faire relire. Éviter de construire toute l'infrastructure avant le premier parcours utilisateur réellement requis.

## Glossaire express

**BFF** : API dédiée à l'expérience d'un frontend. **DTO** : forme de données échangée par l'API. **DI** : injection des dépendances .NET. **CSP** : politique navigateur de sources autorisées. **CSRF** : requête non désirée utilisant l'identité d'une session. **CORS** : politique navigateur de partage entre origines. **Image/conteneur** : artefact d'exécution versionné / instance de cet artefact. **ACR** : registre d'images conteneur Azure. **AKS** : Kubernetes managé par Azure. **Observabilité** : logs, métriques et traces qui expliquent le comportement en production.
