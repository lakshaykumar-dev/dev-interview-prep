import type { Question } from "@/lib/types";

const questions: Question[] = [
  {
    id: "what-is-git",
    level: "Basic",
    q: "What is Git, and how is it different from a centralized system like TFVC?",
    a: [
      "Git is a distributed version control system. Every developer has a full copy of the repository on their own machine, with the whole history of every file.",
      "In a centralized system like TFVC or SVN, the history lives only on the server. You check out files, change them and check them back in, and most actions need the server.",
      "Because Git keeps everything locally, you can commit, branch, view history and compare versions with no network at all. You only talk to the server when you push your work or fetch other people's work.",
      "Branches are also cheap in Git. A branch is just a small pointer to a commit, so you can create one for every task in a second. In TFVC a branch is a full copy of a folder on the server, so teams create far fewer of them.",
    ],
    example: "Think of a shared Google Doc against a notebook. With TFVC everyone edits the one document on the server. With Git everyone has their own full notebook, writes in it offline, and syncs pages with the team later.",
    followUps: [
      {
        q: "If every developer has a full copy, why do you still need a server?",
        a: "The server is the one copy everyone agrees is the truth. Builds run from it, pull requests and reviews happen there, and branch rules protect it. Git does not need it to work, but a team needs it to work together.",
      },
      {
        q: "Does Azure DevOps still support TFVC?",
        a: "Yes, Azure Repos supports both Git and TFVC. Microsoft recommends Git for all new projects, and TFVC gets almost no new features. You mostly meet TFVC in older projects that have not migrated yet.",
      },
    ],
  },
  {
    id: "three-areas",
    level: "Basic",
    q: "What are the working directory, the staging area and the repository in Git?",
    a: [
      "The working directory is the files you see and edit in your folder. The staging area, also called the index, is the list of changes you have chosen for your next commit. The repository is the hidden .git folder that stores every commit.",
      "When you run git add, you copy a change from the working directory into the staging area. When you run git commit, Git saves everything in the staging area as a new commit in the repository.",
      "The staging area lets you build a clean commit. You can change five files but commit only the two that belong to one fix, and commit the rest separately.",
    ],
    code: `git status              # what changed, and what is staged
git add Program.cs      # stage one file
git add -p              # pick parts of a file to stage
git commit -m "Fix null check in login"
git diff                # changes not staged yet
git diff --staged       # changes that will go in the next commit`,
    example: "It works like packing a parcel. Your desk is the working directory, the open box is the staging area, and the sealed and labelled box on the shelf is a commit.",
    followUps: [
      {
        q: "How do you take a file back out of the staging area?",
        a: "Run git restore with the staged option on that file. The change moves back to your working directory and stays there, so you lose nothing. It just won't be part of the next commit.",
      },
      {
        q: "What makes a good commit message?",
        a: "Write a short first line that says what the commit does, like 'Fix null check in login'. Keep it under about 50 characters. If the reason is not obvious, add a blank line and a few sentences on why you made the change.",
      },
    ],
  },
  {
    id: "fetch-vs-pull",
    level: "Basic",
    q: "What is the difference between git fetch and git pull?",
    a: [
      "git fetch downloads new commits and branches from the remote, but it does not touch your files or your current branch. You can look at what changed before you decide what to do.",
      "git pull does a fetch and then merges the remote branch into your current branch straight away. It is quicker, but it can surprise you with a merge or a conflict.",
      "Many developers fetch first, check the incoming commits, and then merge or rebase themselves. You can also make pull rebase instead of merge, which keeps the history straight.",
    ],
    code: `git fetch origin
git log main..origin/main --oneline   # commits you don't have yet
git merge origin/main                 # or: git rebase origin/main

# make every pull rebase instead of merge
git config --global pull.rebase true`,
    example: "Fetch is checking your mailbox and reading the letters at the door. Pull is reading them and immediately filing them into your folders without asking.",
    followUps: [
      {
        q: "What is origin?",
        a: "origin is just the default name Git gives the remote you cloned from. It is a short name for the server URL. You can have more remotes with other names, such as upstream for the original project when you work on a fork.",
      },
      {
        q: "What does it mean when Git says your branch is behind or ahead?",
        a: "Ahead means you have local commits the remote does not have yet, so you need to push. Behind means the remote has commits you don't have, so you need to pull. If you are both, the branches have split and you need to merge or rebase.",
      },
    ],
  },
  {
    id: "merge-vs-rebase",
    level: "Intermediate",
    q: "What is the difference between merge and rebase?",
    a: [
      "Both bring changes from one branch into another. Merge joins the two histories and adds a merge commit. Rebase takes your commits and replays them one by one on top of the other branch, so it looks as if you started your work from its latest commit.",
      "Merge keeps the true history and never rewrites existing commits, so it is always safe. The cost is a busier history with many merge commits.",
      "Rebase gives a clean, straight history that is easy to read. The cost is that it creates new commits with new ids. If someone else already has your old commits, rebasing confuses their copy.",
      "The common rule is simple. Rebase your own local branch to keep it up to date, but never rebase a branch other people already work on.",
    ],
    code: `# keep your feature branch up to date with main
git checkout feature/login
git fetch origin
git rebase origin/main
# fix conflicts if any, then
git add .
git rebase --continue

# tidy your own commits before the pull request
git rebase -i HEAD~3`,
    example: "Say you started a feature last Monday and main got ten new commits since then. Merging main in adds one merge commit to your branch. Rebasing moves your three commits so they sit after those ten, as if you started today.",
    followUps: [
      {
        q: "What is an interactive rebase used for?",
        a: "It lets you edit your recent commits before you share them. You can squash small 'fix typo' commits together, reword messages, reorder commits or drop one. It is a way to clean up your branch before a pull request.",
      },
      {
        q: "How do you get out of a rebase that went wrong?",
        a: "While it is still running, git rebase with the abort option puts everything back as it was before you started. If it already finished, use git reflog to find the commit your branch pointed to before and reset back to it.",
      },
    ],
  },
  {
    id: "reset-vs-revert",
    level: "Basic",
    q: "What is the difference between git reset and git revert?",
    a: [
      "git revert creates a new commit that does the opposite of an old commit. The old commit stays in the history, and you just add an undo on top. This is safe on shared branches like main.",
      "git reset moves your branch pointer back to an earlier commit, so the later commits disappear from the branch. It rewrites history, so use it only on commits you have not pushed yet.",
      "Reset has three modes. Soft keeps the changes staged, mixed keeps them in your files but unstaged, and hard throws them away completely. Be careful with hard, because unsaved work is gone.",
    ],
    code: `# undo a pushed commit safely
git revert a1b2c3d

# undo your last local commit but keep the changes
git reset --soft HEAD~1

# throw away your last local commit and its changes
git reset --hard HEAD~1`,
    example: "Revert is like a bank correction. You don't erase the wrong payment, you add a refund line below it. Reset is like tearing the last page out of your own notebook before anyone has seen it.",
    followUps: [
      {
        q: "A bad commit reached production. Do you revert or reset main?",
        a: "Revert. Other people and the pipeline already have that commit, so rewriting main would break their copies and hide what happened. A revert commit is quick, goes through the normal pipeline, and leaves a clear record.",
      },
      {
        q: "How do you revert a merge commit?",
        a: "You add the mainline option, usually 1, to tell Git which parent to keep. Be aware that if you later want that branch's work back, merging it again won't work, because Git thinks it is already merged. You have to revert the revert.",
      },
    ],
  },
  {
    id: "merge-conflicts",
    level: "Basic",
    q: "What is a merge conflict, and how do you resolve one?",
    a: [
      "A conflict happens when two branches change the same lines of the same file, or one branch deletes a file the other changed. Git can't pick a winner, so it stops and asks you.",
      "Git marks the file with conflict markers. The part between the first marker and the equals line is your version, and the part after it is the incoming version. You edit the file into the correct final code and delete the markers.",
      "Then you stage the file and continue the merge or rebase. Always build and run the tests afterwards, because code can merge cleanly and still be wrong.",
      "You prevent most conflicts by keeping branches short lived, pulling main often and making small pull requests.",
    ],
    code: `<<<<<<< HEAD
var timeout = TimeSpan.FromSeconds(30);
=======
var timeout = TimeSpan.FromSeconds(60);
>>>>>>> feature/retry

# after you fix the file
git add Client.cs
git commit            # or: git rebase --continue`,
    example: "You changed the timeout to 30 seconds while a teammate changed the same line to 60. Git won't guess. You talk to your teammate, agree on 60, keep that line and remove the markers.",
    followUps: [
      {
        q: "Which tools help you resolve conflicts?",
        a: "Visual Studio and VS Code show a three way view with your version, their version and the result side by side, with buttons to accept either one. Azure Repos can also resolve simple conflicts in the browser with its conflicts extension.",
      },
      {
        q: "What if you are halfway through a merge and want to give up?",
        a: "Run git merge with the abort option. Git puts your branch back exactly as it was before the merge started, so you can try again later.",
      },
    ],
  },
  {
    id: "stash",
    level: "Basic",
    q: "What is git stash, and when do you use it?",
    a: [
      "git stash saves your uncommitted changes to a side shelf and gives you a clean working directory. Later you bring the changes back with git stash pop.",
      "You use it when you need to switch branches quickly but your work is not ready to commit. A typical case is an urgent bug on main while you are halfway through a feature.",
      "Stashes are easy to forget, and they never get pushed. For anything longer than a few minutes, a small work in progress commit on your branch is often safer.",
    ],
    code: `git stash push -m "half done login form"
git switch main
# fix the bug, commit, push
git switch feature/login
git stash pop

git stash list   # see all saved stashes`,
    example: "You are halfway through a new form when your lead pings about a production bug. You stash, switch to main, fix the bug, then switch back and pop your half finished form right where you left it.",
    followUps: [
      {
        q: "What is the difference between stash pop and stash apply?",
        a: "Both bring the changes back. Pop also deletes the stash from the list, while apply keeps it. Use apply when you want the same changes on more than one branch.",
      },
      {
        q: "Does stash include new files you never added?",
        a: "No, by default it only saves tracked files. Add the include untracked option when you also want brand new files saved.",
      },
    ],
  },
  {
    id: "gitignore",
    level: "Basic",
    q: "What is a .gitignore file, and why is a file still tracked after you add it there?",
    a: [
      "A .gitignore file lists the files and folders Git should never track. In a .NET project you ignore bin and obj folders, user settings files, local secrets and build output.",
      "It only works for files Git is not already tracking. If a file was committed before you added the rule, Git keeps tracking every change to it.",
      "To fix that, remove the file from the index with the cached option. The file stays on your disk, but Git stops tracking it, and the ignore rule takes over from the next commit.",
    ],
    code: `# .gitignore for a .NET project
bin/
obj/
*.user
.vs/
appsettings.Development.local.json

# stop tracking a file that was already committed
git rm --cached appsettings.Development.local.json
git commit -m "Stop tracking local settings"`,
    example: "Someone committed the obj folder before the .gitignore existed. Every build now shows hundreds of changed files. You run git rm with the cached option on that folder once, commit, and the noise is gone.",
    followUps: [
      {
        q: "Where do you get a good starting .gitignore?",
        a: "Run dotnet new gitignore in your solution folder. It creates the standard Visual Studio .gitignore. Azure Repos and GitHub also offer one when you create a new repository.",
      },
      {
        q: "Does adding a secrets file to .gitignore remove it from history?",
        a: "No. It only stops future tracking. Every old commit still contains the file. If a real secret was committed, treat it as leaked and rotate it.",
      },
    ],
  },
  {
    id: "head-and-branches",
    level: "Intermediate",
    q: "What is HEAD, and what does a detached HEAD mean?",
    a: [
      "A branch in Git is just a name that points to a commit. When you commit, the branch moves forward to the new commit. HEAD is a pointer to where you are right now, which is normally a branch.",
      "A detached HEAD means HEAD points straight at a commit instead of a branch. This happens when you check out an old commit id or a tag.",
      "You can look around and even commit in that state, but no branch moves with your commits. When you switch away, those commits are left with no name and are easy to lose. If you want to keep them, create a branch right there.",
    ],
    code: `git checkout a1b2c3d        # detached HEAD, looking at an old commit
# you made some commits you want to keep
git switch -c fix/from-old-version`,
    example: "A branch is a bookmark in a book and HEAD is your finger. Normally your finger rests on a bookmark and moves with it. In a detached HEAD your finger is on a page with no bookmark, so if you close the book you might not find the page again.",
    followUps: [
      {
        q: "What does HEAD~2 mean?",
        a: "It means two commits before HEAD, following the first parent. HEAD~1 is the previous commit. You use it with commands like reset, rebase and diff to point at recent commits without copying ids.",
      },
      {
        q: "Why is creating a branch in Git so fast?",
        a: "Because Git only writes a tiny file with one commit id in it. It copies no code. That is why teams can make a branch for every task.",
      },
    ],
  },
  {
    id: "branching-strategies",
    level: "Intermediate",
    q: "What branching strategies do teams use, and which one would you pick?",
    a: [
      "GitFlow uses long lived main and develop branches, plus feature, release and hotfix branches. It suits products with planned versions, like a desktop app shipped every quarter, but it brings many merges and slow feedback.",
      "GitHub flow is simpler. main is always deployable. You create a short feature branch, open a pull request, merge it, and deploy main.",
      "Trunk based development goes further. Everyone merges small changes into main at least daily, and unfinished features hide behind feature flags. It needs good automated tests, but it gives the fastest feedback and the fewest conflicts.",
      "For most web apps with a CI/CD pipeline, pick GitHub flow or trunk based development. Add short release branches only if you must support several versions at once.",
    ],
    example: "A team on GitFlow kept feature branches alive for three weeks and lost two days to merges every sprint. After moving to short branches merged daily with feature flags, the merge pain mostly disappeared.",
    followUps: [
      {
        q: "How do you ship to production when an unfinished feature is already in main?",
        a: "Hide it behind a feature flag. The code is deployed but switched off, so users don't see it. You turn the flag on when the feature is ready, and you can turn it off again without a deploy if something breaks.",
      },
      {
        q: "How do you handle a hotfix in GitHub flow?",
        a: "Create a short branch from main, fix the bug, and open a pull request with a fast review. Once it merges, the normal pipeline deploys it. If you deploy from release branches, fix it on main first and cherry pick it to the release branch.",
      },
    ],
  },
  {
    id: "cherry-pick",
    level: "Intermediate",
    q: "What does cherry picking a commit mean, and when do you do it?",
    a: [
      "A cherry pick copies one commit from another branch and applies it on your current branch as a new commit. You get just that change, not the whole branch.",
      "The classic use is a hotfix. You fix a bug on main and cherry pick the fix onto the release branch, so the release gets the fix without the unfinished features that are also on main.",
      "Don't use it as a normal way to move work around. The same change then lives in two commits with different ids, which can cause confusing conflicts later.",
    ],
    code: `git switch release/2.4
git cherry-pick 9f8e7d6
git push origin release/2.4`,
    example: "Version 2.4 is live and a customer finds a wrong tax total. You fix it on main, then cherry pick that one commit onto release/2.4 and ship a patch, without bringing in next month's features.",
    followUps: [
      {
        q: "Can Azure Repos cherry pick for you?",
        a: "Yes. On a completed pull request you can choose cherry pick, pick a target branch, and Azure Repos creates a new branch and a new pull request with that change. The fix still goes through review and build validation.",
      },
      {
        q: "What if the cherry pick conflicts?",
        a: "You resolve it like any merge conflict, stage the files and continue the cherry pick. A conflict often means the target branch has drifted a lot, so test carefully.",
      },
    ],
  },
  {
    id: "amend-last-commit",
    level: "Basic",
    q: "How do you fix your last commit, like a typo in the message or a forgotten file?",
    a: [
      "Use git commit with the amend option. It replaces your last commit with a new one that has the corrected message, or that includes the extra files you just staged.",
      "Amend creates a new commit id, so it rewrites history. That is fine before you push. If you already pushed, you need a force push, so only do it on your own branch.",
    ],
    code: `# forgot a file
git add LoginTests.cs
git commit --amend --no-edit

# fix the message
git commit --amend -m "Add retry to payment client"`,
    example: "You commit the login fix and see the new test file is missing. You stage it, amend, and your one commit now has both the fix and its test.",
    followUps: [
      {
        q: "How do you fix a commit that is not the last one?",
        a: "Use an interactive rebase that goes back far enough, and mark that commit to edit or to reword. You can also create a fixup commit and let the autosquash option fold it into the right commit during the rebase.",
      },
      {
        q: "Should you amend commits on main?",
        a: "No. Others already have those commits, and branch policies usually block force pushes to main anyway. Add a new commit instead.",
      },
    ],
  },
  {
    id: "force-push",
    level: "Intermediate",
    q: "When do you need a force push, and how do you do it safely?",
    a: [
      "A normal push only adds commits. After you rebase or amend, your branch history no longer matches the remote, so a normal push is refused. You need a force push to replace the remote branch.",
      "A plain force push overwrites whatever is on the remote, even commits a teammate pushed a minute ago. Those commits are simply gone from the branch.",
      "Use force with lease instead. It only overwrites the remote if it still looks the way you last saw it. If someone pushed in between, it refuses, and you fetch and check first.",
      "Never force push shared branches like main or develop. In Azure Repos, branch policies or the force push permission block it.",
    ],
    code: `git rebase origin/main
git push --force-with-lease origin feature/login`,
    example: "You rebase your branch and force push, not knowing your teammate pushed a test to the same branch. With a plain force their test vanishes. With force with lease Git stops you and you fetch their work first.",
    followUps: [
      {
        q: "How do you stop anyone from force pushing to main in Azure Repos?",
        a: "Add a branch policy on main. That alone blocks direct pushes, including force pushes, and makes every change go through a pull request. You can also deny the force push permission in the branch security settings.",
      },
      {
        q: "Someone force pushed and commits are missing. Can you get them back?",
        a: "Usually yes. Anyone who had the old commits locally can find them in their reflog and push them again. Azure Repos also keeps a push history for the branch that shows what changed.",
      },
    ],
  },
  {
    id: "reflog",
    level: "Advanced",
    q: "How do you recover a commit you lost after a reset or a bad rebase?",
    a: [
      "Use git reflog. It is a local log of everywhere HEAD has pointed recently, including commits that no branch points to any more.",
      "Find the line from just before the mistake, take its commit id, and reset your branch back to it, or create a new branch at that point.",
      "Git keeps unreachable commits for a while, about 30 days by default, before it cleans them up. So you have a good window to recover. The reflog is local only, though, so it can't save work that never reached your machine.",
    ],
    code: `git reflog
# a1b2c3d HEAD@{0}: reset: moving to HEAD~3
# 7f6e5d4 HEAD@{1}: commit: Add invoice export

git reset --hard 7f6e5d4
# or keep it on a new branch
git branch rescue 7f6e5d4`,
    example: "You ran reset hard and wiped three commits from a whole afternoon. The reflog still lists them, you reset back to the last one, and everything is back in a minute.",
    followUps: [
      {
        q: "Can reflog bring back changes you never committed?",
        a: "No. reflog only tracks commits. Uncommitted changes lost to reset hard are usually gone, which is one reason to commit small and often.",
      },
      {
        q: "What is ORIG_HEAD?",
        a: "Git saves your previous position in ORIG_HEAD before risky commands like reset, merge and rebase. Right after a bad one, resetting to ORIG_HEAD is a quick undo.",
      },
    ],
  },
  {
    id: "bisect",
    level: "Advanced",
    q: "How do you find which commit introduced a bug?",
    a: [
      "Use git bisect. You tell Git one commit where the bug exists and one older commit where it did not. Git checks out the commit in the middle and asks you whether it is good or bad.",
      "Each answer cuts the search in half, so even 1000 commits need only about ten checks. At the end Git names the exact commit that broke things.",
      "If you have a test or a script that fails when the bug is there, git bisect run can do every step for you.",
    ],
    code: `git bisect start
git bisect bad                 # current commit has the bug
git bisect good v2.3.0         # this release was fine
# test, then answer git bisect good or git bisect bad, again and again
git bisect reset               # go back when done

# fully automatic with a test
git bisect run dotnet test --filter InvoiceTotalTests`,
    example: "Invoice totals were right in release 2.3 and wrong now, with 400 commits in between. Bisect runs one test nine times and points at the commit that changed rounding.",
    followUps: [
      {
        q: "How do you find who last changed a line?",
        a: "Use git blame on the file. It shows the commit and author for every line. Visual Studio and Azure Repos both show it in the file view. Use it to find the context of a change, not to blame people.",
      },
      {
        q: "How do you search history for when some code was added or removed?",
        a: "Use git log with the S option and the text you want. It lists commits where the number of times that text appears changed, so you find when a method or setting appeared or disappeared.",
      },
    ],
  },
  {
    id: "tags-releases",
    level: "Basic",
    q: "What are Git tags, and how do you use them for releases?",
    a: [
      "A tag is a fixed name for one commit, like v2.4.0. Unlike a branch, it never moves, so it marks exactly what you shipped.",
      "Use annotated tags for releases. They store who made the tag, when and a message. Light tags are just a name and suit quick personal markers.",
      "Tags are not pushed by default. You push them yourself, and pipelines can then build a release when a new version tag appears.",
    ],
    code: `git tag -a v2.4.0 -m "Release 2.4.0"
git push origin v2.4.0

# list release tags
git tag --list "v2.*"`,
    example: "A customer reports a bug on version 2.4.0. You check out the v2.4.0 tag and get the exact code that is running for them, not today's main.",
    followUps: [
      {
        q: "What is semantic versioning?",
        a: "A version has three numbers, major, minor and patch. Bump patch for bug fixes, minor for new features that don't break anyone, and major for breaking changes. Users can then tell from the number how risky an upgrade is.",
      },
      {
        q: "How can an Azure pipeline run only for release tags?",
        a: "Add a tags include filter to the pipeline trigger, for example v star. Pushing a tag like v2.4.0 starts the release build, while normal commits don't.",
      },
    ],
  },
  {
    id: "pull-requests",
    level: "Basic",
    q: "What is a pull request, and what makes a good one?",
    a: [
      "A pull request asks to merge your branch into another branch, usually main. Teammates review the changes, leave comments, and the pipeline builds and tests the code before anything merges.",
      "A good pull request is small and does one thing. Reviewers can read 200 lines carefully, but they skim 2000.",
      "Give it a clear title and a description that says what changed, why, and how you tested it. Link the work item, and add screenshots for UI changes.",
      "As a reviewer, focus on correctness, security, readability and missing tests. Ask questions instead of giving orders, and approve once the important points are fixed.",
    ],
    example: "A 3000 line pull request sat for a week with one 'looks good' comment. The same work split into five small pull requests got real reviews, and two bugs were caught before merge.",
    followUps: [
      {
        q: "What is a draft pull request?",
        a: "It is a pull request marked as not ready. It runs the build and lets people see your direction early, but nobody is asked to review or approve yet. You publish it when it is ready.",
      },
      {
        q: "How do you handle a review comment you disagree with?",
        a: "Reply with your reason and any facts, like a benchmark or a doc link. If you still don't agree, talk about it on a call. A pull request is a conversation, so either of you may change your mind.",
      },
    ],
  },
  {
    id: "azure-repos-vs-github",
    level: "Basic",
    q: "What is Azure Repos, and how does it compare with GitHub?",
    a: [
      "Azure Repos is the Git hosting part of Azure DevOps. It gives you private Git repositories, pull requests, branch policies and code search, and it ties closely to Azure Boards work items and Azure Pipelines.",
      "GitHub is also Git hosting, owned by Microsoft too. It has the bigger community, open source projects, GitHub Actions, Copilot and strong security scanning.",
      "Both run plain Git, so your commands and skills are the same. The choice is mostly about where the rest of your work lives. Teams that already plan in Azure Boards and deploy with Azure Pipelines often stay on Azure Repos.",
    ],
    example: "A healthcare company tracks every requirement in Azure Boards and needs each commit linked to a work item for audits. Azure Repos makes that link a branch policy, so they keep their code there.",
    followUps: [
      {
        q: "How do you move a repository from Azure Repos to GitHub?",
        a: "Because both are Git, you can import the repo with its full history, or push a mirror clone to the new remote. Pull requests, comments and policies don't move with plain Git, so you migrate those with tools or set them up again.",
      },
      {
        q: "Can Azure Pipelines build code that lives on GitHub?",
        a: "Yes. Azure Pipelines works with GitHub repos through the GitHub app, and it can report build status back on GitHub pull requests.",
      },
    ],
  },
  {
    id: "azure-repos-merge-types",
    level: "Intermediate",
    q: "What merge types does Azure Repos offer when you complete a pull request?",
    a: [
      "Merge without fast forward keeps every commit from your branch and adds a merge commit. You keep the full history, but main gets busy.",
      "Squash commit combines all your branch commits into one commit on main. main stays clean with one commit per pull request, and 'fix typo' commits disappear.",
      "Rebase and fast forward replays your commits on top of main with no merge commit, so history is a straight line.",
      "Semi linear merge rebases your commits on main and then adds a merge commit. You get a straight line plus a clear marker for each pull request.",
      "You can limit which types are allowed with a branch policy on main, so the whole team keeps the same style. Squash is a common choice.",
    ],
    example: "A team allowed every merge type and main became hard to read. They limited main to squash only, and now every line in the history is one reviewed pull request with its work item.",
    followUps: [
      {
        q: "What is the downside of squash merging?",
        a: "You lose the individual commits from the branch on main. Also, if you keep working on the same branch after it was squashed, Git doesn't know those commits are in main, so you may see conflicts. Start a new branch after each merge.",
      },
      {
        q: "What does the 'delete source branch' option do?",
        a: "It removes your feature branch from the server after the merge. It keeps the branch list clean. Your local copy stays until you delete it yourself.",
      },
    ],
  },
  {
    id: "azure-repos-security",
    level: "Intermediate",
    q: "How do you protect the main branch and control access in Azure Repos?",
    a: [
      "Start with branch policies on main. Once a branch has a policy, nobody can push to it directly, so every change goes through a pull request.",
      "Add rules such as a minimum number of reviewers, linked work items, all comments resolved, and a build validation pipeline that must pass. Add required reviewers for sensitive paths, like the database folder.",
      "Then use repository and branch security. Give contributors rights to create branches and pull requests, and keep permissions like bypass policies, force push and manage permissions for a very small group.",
      "Finally, protect against secrets. Turn on GitHub Advanced Security for Azure DevOps, or a similar scanner, to block pushes that contain secrets.",
    ],
    example: "A junior developer accidentally ran a force push to main at another company and wiped a day of work. After adding a branch policy and removing force push rights, that mistake simply can't happen.",
    followUps: [
      {
        q: "How do you make developers name branches consistently?",
        a: "Use branch security to allow branch creation only under folders like feature, bugfix and release. Azure Repos treats a slash in a branch name as a folder, so you can set rights per folder.",
      },
      {
        q: "Can you require that every commit links to a work item?",
        a: "The check for linked work items is a pull request policy, so every change into main must link one. Developers usually link a work item by writing its number in the pull request or commit message.",
      },
    ],
  },
  {
    id: "secret-committed",
    level: "Intermediate",
    q: "You committed a password or an API key and pushed it. What do you do?",
    a: [
      "First, rotate the secret right away. Treat it as stolen, because anyone who cloned or saw the repo may have it. Deleting it from history does not undo the leak.",
      "Then remove it from the code and move it to a safe place, like Azure Key Vault, user secrets on your machine, or pipeline secret variables.",
      "If you must clean history too, use a tool like git filter repo or BFG Repo Cleaner, then force push and ask everyone to clone again. On a shared repo this is disruptive, which is why rotating comes first.",
      "To stop it happening again, turn on push protection with secret scanning and add a pre commit scanner.",
    ],
    code: `# keep local secrets out of the repo in .NET
dotnet user-secrets init
dotnet user-secrets set "Payment:ApiKey" "your-key"

# read it in code like any other setting
var key = builder.Configuration["Payment:ApiKey"];`,
    example: "A developer pushed a storage account key in appsettings.json. The team regenerated the key within the hour, moved it to Key Vault, and only then cleaned the history. Bots scanning public repos find leaked keys within minutes.",
    followUps: [
      {
        q: "Is a private repository safe enough to keep secrets in?",
        a: "No. Everyone with read access, every clone on every laptop and every build agent gets the secret. Access changes over time and old clones stay around, so keep secrets out of source control completely.",
      },
      {
        q: "How do pipelines get secrets without them being in the repo?",
        a: "Store them in a variable group linked to Key Vault, or in secret pipeline variables. Azure Pipelines hides their values in logs. Better still, use a service connection with workload identity, so many secrets aren't needed at all.",
      },
    ],
  },
  {
    id: "git-hooks",
    level: "Intermediate",
    q: "What are Git hooks, and how do teams use them?",
    a: [
      "Hooks are scripts Git runs on events like before a commit or before a push. If the script fails, Git stops the action.",
      "Teams use a pre commit hook to format code, run a linter or scan for secrets, and a pre push hook to run quick tests.",
      "Hooks live in your local .git folder, so they are not shared when someone clones. Teams share them with tools like Husky.Net or Husky, or by pointing Git at a hooks folder in the repo.",
      "Anyone can skip local hooks, so they are a quick early warning only. The real checks still belong in the pipeline and branch policies.",
    ],
    code: `# run dotnet format before every commit with Husky.Net
dotnet new tool-manifest
dotnet tool install Husky
dotnet husky install
dotnet husky add pre-commit -c "dotnet format --verify-no-changes"`,
    example: "Code reviews kept getting stuck on spacing and unused usings. A pre commit hook running dotnet format fixed it before code even reached a pull request, so reviews went back to real issues.",
    followUps: [
      {
        q: "Why not run the full test suite in a pre commit hook?",
        a: "Because slow hooks annoy people and they start skipping them. Keep hooks to a few seconds and leave the full suite to the build validation pipeline.",
      },
      {
        q: "What is the difference between client side and server side hooks?",
        a: "Client hooks run on the developer's machine and can be skipped. Server checks, like Azure Repos branch policies and push protection, run on the server and can't be skipped by the developer.",
      },
    ],
  },
  {
    id: "large-files-monorepo",
    level: "Advanced",
    q: "How do you handle large files and very large repositories in Git?",
    a: [
      "Git stores every version of every file forever, so a big binary that changes often makes every clone slow. Videos, design files and large datasets don't belong in plain Git.",
      "Git LFS fixes this. The repo stores a small pointer file, and the real file sits on a separate LFS server. Clones download only the versions they need. Azure Repos and GitHub both support it.",
      "For huge repos with long histories, a shallow clone fetches only recent commits, which speeds up build agents a lot. Sparse checkout gets only the folders you need, and partial clone skips old file contents until you ask for them.",
    ],
    code: `git lfs install
git lfs track "*.psd"
git add .gitattributes

# fast clone for a build agent
git clone --depth 1 https://dev.azure.com/org/project/_git/app

# only the folders you work on
git sparse-checkout set src/Api src/Shared`,
    example: "A team committed sample videos for UI tests and clones grew to 4 GB. They moved the videos to LFS and set the pipeline checkout to fetch depth 1, and build checkout time dropped from minutes to seconds.",
    followUps: [
      {
        q: "How do you make Azure Pipelines check out less history?",
        a: "Set fetchDepth on the checkout step, for example to 1. New pipelines already default to a shallow fetch. Raise the depth if a tool needs history, like a versioning tool that reads tags.",
      },
      {
        q: "Monorepo or many repositories?",
        a: "A monorepo makes shared changes and refactors across projects easy and keeps versions in step. Many repos give clear ownership and simpler pipelines. Pick a monorepo when the projects change together often, and separate repos when teams and release cycles are independent.",
      },
    ],
  },
  {
    id: "tfvc-to-git",
    level: "Advanced",
    q: "How would you migrate a project from TFVC to Git in Azure DevOps?",
    a: [
      "Azure Repos has a built in import that brings a TFVC folder into a new Git repo, with up to 180 days of history. For most teams that is enough. Keep the old TFVC repo read only for older history.",
      "If you need the full history, use a tool like git tfs. It is slower and you need to test it on a copy first.",
      "Before you move, clean up. Remove binaries and packages that were checked in, and add a proper .gitignore and NuGet restore instead. Map TFVC branches to a simple Git strategy rather than copying every old branch.",
      "Then switch the pipelines to the new repo, add branch policies, train the team on Git basics and pick a cut over date when TFVC becomes read only.",
    ],
    example: "A team moved a ten year old TFVC project with checked in DLLs. They imported 180 days of history, replaced the DLLs with NuGet packages, and the Git repo came out a quarter of the size.",
    followUps: [
      {
        q: "What is the hardest part of the migration?",
        a: "Usually the people, not the tools. Developers used to check out and check in must learn local commits, branches and pull requests. Short training and a cheat sheet of common commands help a lot.",
      },
      {
        q: "What happens to work item links from TFVC changesets?",
        a: "The old changesets and their links stay in the TFVC repo, which you keep read only. New Git commits and pull requests link to work items as usual from the cut over date.",
      },
    ],
  },
];

export default questions;
