'use strict';
const $ = id => document.getElementById(id);
const voiceIcon = $('send').innerHTML;
const SLACK_HOME = 'https://slack.com/';
const initial = {
  'Viktor DMs': [
    {id:'hello', source:'Slack DMs', text:`Hi :wave:, great to meet you. I'm Viktor, your new AI employee.

:speech_balloon: DM me here like you'd message a coworker.
:mega: Mention @Viktor in any channel and I'll read the thread first.
:electric_plug: I connect to 9800+ tools. Gmail is already connected. Need another one? Tell me and I'll set it up.
:mag: I'm reading the workspace history now, and I'll send you ideas over the next few hours.
:brain: I remember what happens in the channels I'm invited to, so inviting me to the channels where the work happens is how I get up to speed.

To start, I can do one of these right now:

Or just tell me what you need, and I'll take it from there.`, replies:['I can flag emails that need replies.', 'I can also make you a daily brief.']},
    {id:'mail', source:'Slack DMs', text:`Your Gmail (alex@example.com ↗) is connected, and I've had a look around. I only read things and didn't change anything.

•  Sending addresses: you can send from 3 addresses. Gmail picks work@example.com unless told otherwise, so before every send or draft I'll name the address I'm using (work, personal or billing).
•  Size: about 12k messages, and about 24 of them are unread in your inbox. 5 filters move most newsletters into Newsletters.
•  Labels: I noted the ones you use, like To-do and Payments, so I can sort mail into them later.

Some things I can do from here: a daily summary of what's new in your inbox, a list of unanswered threads, sorting payments into Payments, or drafting replies for you to approve. Want any of these?`, replies:['Show me the inbox options.', 'You can review the Gmail integration and its permissions.']},
    {id:'ideas', source:'Slack DMs', text:`Hey Alex! Now that we're set up, here are two more things I could take off your plate. Both work with just your Gmail, so nothing else to connect:

• Subscription & renewal radar. I find every recurring charge, free trial and renewal in your inbox and remind you a few days before anything bills.
• Inbox detox. A one-time sweep that ranks the senders flooding your inbox and gives you a short list of what to unsubscribe from or auto-archive.

Details are in the thread. I can also help the group if you want: invite me to a channel like #ideas or #weekend and I'll suggest ideas, but only with your OK 🚀`, replies:['Subscription & renewal radar', 'Inbox detox']},
    {id:'web', source:'Viktor app', text:`Hi! I'm Viktor, your new hire. Here's where I'd start for you: pick one and I'll get going, or just tell me what you need.`, replies:[]}
  ],
  'AI Agents feedback digest': [],
  'Daily inbox brief': [],
  'Portfolio refresh': []
};
let conversations = new Map(Object.entries(initial));
try {
  const saved = JSON.parse(localStorage.getItem('viktor-demo-v1'));
  if (Array.isArray(saved)) conversations = new Map(saved);
} catch {}
let active = conversations.keys().next().value;
let source = 'All', paneView = '', threadId = '', replyingTo = null, attachments = [];
let menuTrigger;
const history = [];
const suggestions = ['Flag emails that need replies', 'Make me a daily brief', 'Tell me what I missed'];
const cards = [
  ['▣', 'One-page guide to my week', 'A clean one-pager you can share with anyone.'],
  ['➤', 'Find and shortlist options for me', 'Viktor browses, compares, and hands you a shortlist.'],
  ['M', 'Morning brief from my inbox', 'What needs a reply, every weekday at 8.']
];
const dismissed = new Set();
const threadDetails = {
  hello: ['Hi, great to meet you', '1:27 PM'],
  mail: ['Your Gmail', '1:28 PM'],
  ideas: ['Hey Alex!', '1:29 PM']
};
const pinnedThreads = new WeakSet();
let profileOpen = false;
const demoReplies = {
  hello: [
    {name:'alex.demo', text:"I'm all set up and getting to know the workspace now. Tap a button above to get a first result in a minute or two, or just tell me what's on your plate."},
    {text:`Quick note so I can actually be useful: I'm only in #demo right now, and it's empty, so I can't read anything else in the workspace yet.

Two questions:

• What's this workspace for? It looks like a friends/community space (#off-topic, #gym, #ideas…). Do you mostly want help with your own stuff, like your Gmail and research, or something for the group?
• Want me in any channels? If so, invite me with /invite @Viktor. #ideas, #jobs or #market look like places I could help. Until then, Flag emails that need replies is the button that will get you the most.`}
  ],
  mail: [
    {mine:true, name:'alex.demo', text:'wait who can use you and who can access my email?'},
    {text:`Good question. Here's how your settings are right now:

Who can use me: everyone in this Slack workspace (about 20 people), Slack guests included. Nobody is blocked. I can only start DMs with you and 3 other people, but anyone can DM me or mention me in a channel I'm in.

Who can use your Gmail through me: I couldn't check this. Each connection is either shared with the whole team or limited to people you pick, and my tools don't show which one yours is. Check it under Access here: https://app.viktor.com/integrations/gmail. You always keep access, since you connected it.

What's already protected: reading and searching mail works without asking. Sending, drafting, labelling, archiving and deleting each need someone to approve them.

One more thing: every member can connect integrations and change the settings on connections other people made. That means someone could switch Gmail actions to run without approval.

With a small community workspace, I'd lock it down:

• Limit your Gmail to just you. Only you can approve this.
• Stop members from changing settings on connections other people made. This needs a workspace admin, which is you.
• Optionally, let only you (or a short list) use me at all.

Want me to set up 1 and 2 now? You'll get an approval button for each, and both can be undone at https://app.viktor.com/settings/permissions.`}
  ],
  ideas: [
    {name:'alex.demo', text:`1. Subscription & renewal radar

Why: Charges for streaming, apps, gym, domains and cloud storage are spread across dozens of receipt emails. Free trials quietly turn into paid plans.

What I'd do:

• Do a one-time scan of your Gmail for receipts, invoices, "your trial ends" and "renewal" emails, then build a table of every recurring cost: service, amount, currency, billing cycle and next charge date.
• Send it to you as a tidy spreadsheet with a monthly and yearly total.
• After that, run a light check every week and DM you about 3 days before anything renews or a trial ends, with a link to cancel if one is easy to find.

How it works: A one-off analysis, then a weekly scheduled task that only messages you when something is coming up.

What you'd get: No more surprise charges, and a clear view of what you're paying for.

What I'd need: Just your OK. Gmail is already connected. I only read, and I never cancel or reply to anything without asking you.`},
    {text:`2. Inbox detox (one-off)

Why: Most personal inboxes are 80% newsletters, promos and notifications, which buries the few emails that matter.

What I'd do:

• Look at the last ~3 months of mail and group it by sender.
• Rank the senders by volume and whether you ever open or reply to them.
• Sort each one into a short list: unsubscribe, auto-archive or label, or keep.
• Once you've picked, I'll create the Gmail labels or filters for you after you confirm, and give you the unsubscribe links in one place.

How it works: On demand, takes a few minutes. You decide on everything, and I don't delete or change anything until you say yes.

What you'd get: A quieter inbox. It also makes the "emails that need replies" flag and the daily brief from my welcome message much sharper.

What I'd need: Just a "go". If you'd rather point me at something else entirely, like work, side projects or the friends group, tell me what eats your time and I'll suggest ideas for that.`}
  ]
};
for (const item of conversations.get('Viktor DMs') || []) {
  const seed = initial['Viktor DMs'].find(message => message.id === item.id);
  if (demoReplies[item.id] && seed && item.replies.slice(0, 2).every((reply, index) => reply === seed.replies[index])) {
    item.replies = [...demoReplies[item.id], ...item.replies.slice(2)];
  }
}
let sidebarWidth = 230;

function persist() {
  try { localStorage.setItem('viktor-demo-v1', JSON.stringify([...conversations])); } catch {}
}
function button(label, action, parent) {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = label;
  element.onclick = action;
  parent.append(element);
  return element;
}
function paragraph(text, parent) {
  const p = document.createElement('p');
  p.textContent = text;
  parent.append(p);
}
function projectList() {
  const list = $('projects');
  list.replaceChildren();
  for (const name of conversations.keys()) {
    const item = button(name === 'Viktor DMs' ? 'Viktor' : name, () => select(name), list);
    item.setAttribute('aria-current', String(name === active));
    if (name === conversations.keys().next().value) {
      const label = document.createElement('small');
      label.textContent = 'Projects';
      list.append(label);
    }
  }
  button('New job', () => $('newProject').showModal(), list);
  const projectFooter = document.createElement('div');
  projectFooter.className = 'project-footer';
  button('Browse jobs', () => openPane('Projects'), projectFooter);
  list.append(projectFooter);
  const resize = document.createElement('div');
  resize.id = 'projectResize';
  resize.tabIndex = 0;
  resize.setAttribute('role', 'separator');
  resize.setAttribute('aria-label', 'Resize sidebar');
  resize.setAttribute('aria-orientation', 'vertical');
  function setWidth(width) {
    sidebarWidth = Math.min(400, Math.max(160, width));
    document.body.style.setProperty('--projects-width', sidebarWidth + 'px');
    resize.setAttribute('aria-valuenow', sidebarWidth);
  }
  resize.setAttribute('aria-valuemin', 160);
  resize.setAttribute('aria-valuemax', 400);
  resize.setAttribute('aria-valuenow', sidebarWidth);
  resize.onpointerdown = event => resize.setPointerCapture(event.pointerId);
  resize.onpointermove = event => {
    if (!resize.hasPointerCapture(event.pointerId)) return;
    setWidth(Math.round(event.clientX - list.getBoundingClientRect().left));
  };
  resize.onkeydown = event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    setWidth(sidebarWidth + (event.key === 'ArrowRight' ? 10 : -10));
  };
  list.append(resize);
}
function select(name) {
  active = name;
  threadId = '';
  profileOpen = false;
  source = 'All';
  replyingTo = null;
  $('reply').hidden = true;
  $('filterLabel').textContent = 'All';
  closePanel();
  projectList();
  render();
}
function render() {
  $('filterTitle').textContent = active === 'Viktor DMs' ? 'Viktor' : active;
  $('filter').setAttribute('aria-label', $('filterTitle').textContent + '. ' + (source === 'All' ? 'Showing all messages' : 'Showing ' + source) + '. Choose what to show');
  const container = $('messages');
  const scroll = container.scrollTop;
  container.replaceChildren();
  const heading = document.createElement('div');
  heading.className = 'stamp';
  heading.textContent = active === 'Viktor DMs' ? 'Tue, Nov 24 1:27 PM' : active;
  if (active === 'Viktor DMs' && source !== 'Viktor app') {
    const divider = document.createElement('div');
    divider.className = 'divider';
    const sourceLabel = document.createElement('span');
    sourceLabel.textContent = 'Slack DMs  1:27 PM';
    divider.append(sourceLabel);
    container.append(heading, divider);
  } else {
    container.append(heading);
  }
  const messages = conversations.get(active).filter(item => source === 'All' || item.source === source);
  if (!messages.length) paragraph('Zatím tu nejsou žádné zprávy.', container);
  for (const item of messages) {
    const article = document.createElement('article');
    article.dataset.message = item.id;
    if (item.mine) article.className = 'mine';
    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.setAttribute('role', 'toolbar');
    actions.setAttribute('aria-label', 'Message actions');
    article.append(messageAvatar(item.mine), messageBubble(item), actions);
    button('Reply', () => beginReply(item), actions).setAttribute('aria-label', 'Reply');
    button('Reply in thread', () => openThread(item), actions).setAttribute('aria-label', 'Reply in thread');
    if (item.source === 'Viktor app') {
      button('Add reaction', event => showMenu(event.currentTarget, ['👍', '❤️', '🎉'], emoji => {
        item.reaction = item.reaction === emoji ? null : emoji;
        persist();
        render();
      }), actions).setAttribute('aria-label', 'Add reaction');
    }
    if (item.reaction) {
      button(item.reaction + ' 1', () => {
        item.reaction = null;
        persist();
        render();
      }, article).className = 'reaction-badge';
    }
    button('⋯', event => {
      showMenu(event.currentTarget, ['Copy message'], () => navigator.clipboard?.writeText(item.text).catch(() => {}));
    }, actions).setAttribute('aria-label', 'More actions');
    container.append(article);
    if (item.id === 'hello') {
      const choices = document.createElement('div');
      choices.className = 'suggest';
      for (const suggestion of suggestions) {
        const link = document.createElement('a');
        link.className = 'thread-suggestion';
        link.href = SLACK_HOME;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = suggestion;
        choices.append(link);
      }
      container.append(choices);
    }
    if (item.replies.length) {
      const count = item.replies.length;
      const replies = button('', () => openThread(item), container);
      const avatars = document.createElement('span');
      avatars.className = 'reply-avatars';
      const senders = new Set(item.replies.map(reply => Boolean(reply.mine)));
      for (const mine of [false, true]) {
        if (senders.has(mine)) avatars.append(messageAvatar(mine));
      }
      const label = document.createElement('span');
      label.className = 'reply-count';
      label.textContent = count + (count === 1 ? ' reply' : ' replies');
      const age = document.createElement('span');
      age.className = 'reply-age';
      if (threadDetails[item.id]) age.textContent = '8d ago';
      replies.append(avatars, label, age);
      replies.className = 'replies';
    }
    if (item.id === 'web') {
      for (const [icon, title, description] of cards) {
        if (dismissed.has(title)) continue;
        const row = document.createElement('div');
        row.className = 'suggestion';
        const choice = button(title, () => {
          $('draft').value = title;
          $('draft').oninput();
          $('draft').focus();
        }, row);
        choice.dataset.icon = icon;
        const name = document.createElement('span');
        name.textContent = title;
        choice.replaceChildren(name);
        const supporting = document.createElement('small');
        supporting.textContent = description;
        choice.append(supporting);
        const dismiss = button('×', () => { dismissed.add(title); row.remove(); }, row);
        dismiss.setAttribute('aria-label', 'Dismiss ' + title);
        container.append(row);
      }
    }
  }
  container.scrollTop = scroll;
  updateJump();
}
function messageAvatar(mine) {
  const avatar = document.createElement('img');
  avatar.className = 'message-avatar';
  avatar.src = mine ? 'assets/account.jpg' : 'assets/viktor.webp';
  avatar.alt = mine ? 'You' : 'Viktor';
  avatar.width = 20;
  avatar.height = 20;
  return avatar;
}
function messageBubble(item) {
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  const accents = /^(Hi :wave:.*)$|(Sending addresses:|Size:|Labels:|Subscription & renewal radar\.|Inbox detox\.)|(alex@example\.com ↗|work@example\.com)|(Newsletters|To-do|Payments)/gm;
  for (const block of item.text.split('\n\n').flatMap(block => item.id === 'mail' && block.startsWith('•') ? block.split('\n') : [block])) {
    const part = document.createElement('p');
    const isMailBullet = item.id === 'mail' && block.startsWith('•');
    if (isMailBullet) part.className = 'mail-bullet';
    let cursor = isMailBullet ? 3 : 0;
    for (const match of item.mine ? [] : block.matchAll(accents)) {
      part.append(block.slice(cursor, match.index));
      const inline = document.createElement(match[3] ? 'a' : match[4] ? 'em' : 'strong');
      inline.textContent = match[0];
      if (match[3]) inline.href = 'mailto:' + match[0].split(' ')[0];
      part.append(inline);
      cursor = match.index + match[0].length;
    }
    part.append(block.slice(cursor));
    bubble.append(part);
  }
  return bubble;
}
function threadMessage(item, parent) {
  const row = document.createElement('article');
  row.className = item.mine ? 'thread-message mine' : 'thread-message';
  const bubble = messageBubble(item);
  if (item.text === demoReplies.hello[1].text) {
    const lines = item.text.split('\n\n');
    bubble.replaceChildren();
    paragraph(lines[0], bubble);
    paragraph(lines[1], bubble);
    const list = document.createElement('ol');
    for (const [index, line] of lines[2].split('\n').entries()) {
      const row = document.createElement('li');
      const heading = document.createElement('strong');
      const [title, remaining] = line.slice(2).split('? ');
      heading.textContent = title + '?';
      row.append(heading);
      if (index === 0) {
        row.append(' ' + remaining);
      } else {
        const code = document.createElement('code');
        code.textContent = '/invite @Viktor';
        const [before, after] = remaining.split(code.textContent);
        const emphasis = document.createElement('strong');
        emphasis.textContent = 'Flag emails that need replies';
        const [beforeEmphasis, afterEmphasis] = after.split(emphasis.textContent);
        row.append(' ' + before, code, beforeEmphasis, emphasis, afterEmphasis);
      }
      list.append(row);
    }
    bubble.append(list);
  }
  if (item.text === demoReplies.mail[1].text) {
    const steps = [...bubble.children].find(part => part.textContent.startsWith('• Limit your Gmail'));
    const list = document.createElement('ol');
    list.className = 'thread-reply-steps';
    for (const step of steps.textContent.split('\n')) {
      const row = document.createElement('li');
      row.textContent = step.slice(2);
      list.append(row);
    }
    steps.replaceWith(list);
  }
  if (item.name && !item.mine) {
    const mention = button(item.name, () => {
      profileOpen = true;
      openPane('Profile', false);
    }, bubble);
    mention.className = 'thread-mention';
    mention.setAttribute('aria-label', "Open " + item.name + "'s profile");
    bubble.firstElementChild.prepend(mention, ' ');
  }
  row.append(messageAvatar(item.mine), bubble);
  parent.append(row);
}
function beginReply(item) {
  replyingTo = item;
  $('reply').replaceChildren(document.createTextNode('Odpověď ve vlákně '));
  button('×', () => { replyingTo = null; $('reply').hidden = true; }, $('reply')).setAttribute('aria-label','Cancel reply');
  $('reply').hidden = false;
  $('draft').focus();
}
function openThread(item) {
  if (threadId !== item.id) {
    $('threadDraft').value = '';
    $('threadFiles').value = '';
    $('threadFileNames').textContent = '';
    $('threadDraft').oninput();
  }
  threadId = item.id;
  openPane('Thread');
}
function renderContents(body) {
  const list = document.createElement('ul');
  list.className = 'content-list';
  body.append(list);
  for (const [label, path, time] of [
    ['Gmail', '', '33m'],
    ['app.viktor.com', 'integrations/gmail', '34m'],
    ['app.viktor.com', 'settings/permissions', '34m']
  ]) {
    const row = document.createElement('li');
    list.append(row);
    const link = path ? document.createElement('a') : button(label, () => $('gmailPreview').showModal(), row);
    link.className = path ? 'content-link' : 'gmail-content';
    if (path) {
      link.href = 'https://app.viktor.com/' + path;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = label;
      row.append(link);
    }
    const timestamp = document.createElement('span');
    timestamp.className = 'content-time';
    timestamp.textContent = time;
    link.append(timestamp);
    const more = button('⋯', event => showMenu(event.currentTarget, [path ? 'Copy link' : 'Open image'], () => {
      if (path) navigator.clipboard?.writeText(link.href).catch(() => {});
      else $('gmailPreview').showModal();
    }), row);
    more.className = 'content-more';
    more.setAttribute('aria-label', 'More for ' + label);
  }
}
function openPane(view, remember = true) {
  if (remember && paneView && paneView !== view) history.push(paneView);
  paneView = view;
  $('pane').className = view === 'Thread' ? 'thread-open' : '';
  const showThreadTabs = view === 'Thread' || view === 'Profile' || (view === 'Contents' && (threadId || profileOpen));
  $('profileTabWrap').hidden = !profileOpen;
  $('profileTab').setAttribute('aria-pressed', String(view === 'Profile'));
  $('threadTab').hidden = !threadId;
  $('closeThreadTab').hidden = !threadId;
  $('threadToolbar').hidden = !showThreadTabs;
  $('paneHeading').hidden = Boolean(showThreadTabs);
  $('threadTab').setAttribute('aria-pressed', String(view === 'Thread'));
  $('threadContents').setAttribute('aria-pressed', String(view === 'Contents'));
  $('pinThread').hidden = view !== 'Thread';
  $('splitThread').hidden = view !== 'Thread';
  $('threadSlack').hidden = view !== 'Thread';
  $('expandThread').hidden = view !== 'Thread' && view !== 'Profile';
  $('splitContents').hidden = true;
  $('threadJump').hidden = true;
  $('expandThread').setAttribute('aria-label', 'Expand');
  $('threadComposer').hidden = view !== 'Thread';
  $('pane').hidden = false;
  $('details').setAttribute('aria-expanded', 'true');
  $('paneTitle').textContent = view;
  $('paneCount').hidden = view !== 'Contents' || active !== 'Viktor DMs';
  $('details').setAttribute('aria-label', 'Hide side pane');
  const body = $('paneBody');
  body.replaceChildren();
  if (history.length) button('‹ Back', () => openPane(history.pop(), false), body);
  if (view === 'Contents') {
    if (active !== 'Viktor DMs') {
      paragraph('No contents yet', body);
      return;
    }
    renderContents(body);
  } else if (view === 'Profile') {
    const profile = document.createElement('section');
    profile.className = 'slack-profile';
    const name = document.createElement('h2');
    name.textContent = 'alex.demo';
    profile.append(name);
    const email = 'alex@example.com';
    paragraph(email, profile);
    button('Copy email', () => navigator.clipboard?.writeText(email).catch(() => {}), profile);
    const badges = document.createElement('h3');
    badges.textContent = 'Badges';
    profile.append(badges);
    paragraph('Job lead · Bronze', profile);
    paragraph('Everywhere · Bronze', profile);
    body.append(profile);
  } else if (view === 'Threads') {
    const items = conversations.get(active);
    if (!items.length) paragraph('Zatím tu nejsou žádná vlákna.', body);
    for (const item of items) button(item.text.slice(0, 48) + ' ›', () => openThread(item), body);
  } else if (view === 'Thread') {
    const item = conversations.get(active).find(entry => entry.id === threadId);
    const [title, time] = threadDetails[item.id] || ['Thread', ''];
    const fromSlack = item.source === 'Slack DMs';
    $('threadTabLabel').textContent = title;
    $('threadTab').title = title;
    $('closeThreadTab').setAttribute('aria-label', 'Close ' + title);
    $('threadDraft').placeholder = fromSlack ? 'Reply in Slack DMs' : 'Reply in thread…';
    $('threadSlack').hidden = !fromSlack;
    if (fromSlack) $('threadSlack').href = SLACK_HOME;
    $('pinThread').setAttribute('aria-pressed', String(pinnedThreads.has(item)));
    $('pinThread').setAttribute('aria-label', pinnedThreads.has(item) ? 'Unpin thread' : 'Pin thread');
    if (time) {
      const stamp = document.createElement('div');
      stamp.className = 'stamp';
      stamp.textContent = 'Tue, Nov 24 ' + time;
      const divider = document.createElement('div');
      divider.className = 'divider';
      const label = document.createElement('span');
      label.textContent = 'Slack DMs';
      const sourceTime = document.createElement('time');
      sourceTime.textContent = time;
      label.append(sourceTime);
      divider.append(label);
      body.append(stamp, divider);
    }
    threadMessage(item, body);
    if (item.id === 'hello') {
      const choices = document.createElement('div');
      choices.className = 'suggest';
      for (const suggestion of suggestions) {
        const link = document.createElement('a');
        link.href = $('threadSlack').href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'thread-suggestion';
        link.textContent = suggestion;
        choices.append(link);
      }
      body.append(choices);
    }
    for (const reply of item.replies) {
      threadMessage(typeof reply === 'string' ? {text: reply} : reply, body);
    }
    body.scrollTop = body.scrollHeight;
    updateThreadJump();
  } else if (view === 'Files') {
    const names = conversations.get(active).flatMap(item => item.files || []);
    paragraph(names.length ? names.join(', ') : 'Zatím tu nejsou žádné přílohy.', body);
  } else if (view === 'Sources') {
    for (const option of ['All', 'Slack DMs', 'Viktor app']) button(option, () => setSource(option), body);
  } else if (view === 'Projects' || view === 'Spaces') {
    for (const name of conversations.keys()) button(name, () => select(name), body);
    button('New job', () => $('newProject').showModal(), body);
  } else if (view === 'Search') {
    const input = document.createElement('input');
    input.type = 'search';
    input.placeholder = 'Search ve zprávách';
    input.setAttribute('aria-label', input.placeholder);
    const results = document.createElement('div');
    body.append(input, results);
    input.oninput = () => {
      results.replaceChildren();
      const query = input.value.trim().toLowerCase();
      if (!query) return;
      for (const [name, items] of conversations) {
        for (const item of items.filter(entry => entry.text.toLowerCase().includes(query))) {
          button(name + ' · ' + item.text.slice(0, 45), () => { select(name); openThread(item); }, results);
        }
      }
      if (!results.children.length) paragraph('Žádné výsledky.', results);
    };
    input.focus();
  } else {
    paragraph('This section has no local content.', body);
  }
}
function closePanel() {
  paneView = '';
  history.length = 0;
  $('pane').hidden = true;
  $('details').setAttribute('aria-expanded', 'false');
  $('details').setAttribute('aria-label', 'Show side pane');
}
function closeMenu() {
  $('menu').hidden = true;
  menuTrigger?.setAttribute('aria-expanded', 'false');
}
function showMenu(anchor, options, selectOption) {
  const wasOpen = !$('menu').hidden && menuTrigger === anchor;
  closeMenu();
  if (wasOpen) return;
  menuTrigger = anchor;
  anchor.setAttribute('aria-expanded', 'true');
  const menu = $('menu');
  menu.replaceChildren();
  const sourceMenu = anchor === $('filter');
  menu.className = sourceMenu ? 'source-menu' : '';
  menu.setAttribute('role', sourceMenu ? 'dialog' : 'group');
  menu.setAttribute('aria-label', sourceMenu ? 'Channels' : (anchor.getAttribute('aria-label') || 'Options'));
  for (const option of options) {
    const row = button(option, () => { selectOption(option); closeMenu(); anchor.focus(); }, menu);
    if (anchor === $('filter')) {
      row.setAttribute('aria-pressed', String(source === option));
      row.dataset.source = option;
    }
  }
  if (sourceMenu) {
    for (const channel of ['iMessage', 'WhatsApp']) {
      const row = button('Add ' + channel, () => {
        closeMenu();
        $('channelNoticeTitle').textContent = 'Add ' + channel;
        $('channelNotice').showModal();
      }, menu);
      row.className = 'add-channel';
      row.dataset.source = channel;
    }
  }
  menu.hidden = false;
  const rect = anchor.getBoundingClientRect();
  const left = rect.left;
  menu.style.left = Math.max(4, Math.min(left, innerWidth - menu.offsetWidth - 8)) + 'px';
  menu.style.top = (rect.bottom + menu.offsetHeight + 8 < innerHeight ? rect.bottom + (anchor === $('filter') ? 6 : 4) : rect.top - menu.offsetHeight - 4) + 'px';
  const selected = sourceMenu ? [...menu.children].find(row => row.dataset.source === source) : null;
  (selected || menu.firstElementChild).focus();
  menu.onkeydown = event => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const rows = [...menu.children];
    const current = rows.indexOf(document.activeElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? rows.length - 1
      : (current + (event.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
    rows[next].focus();
  };
}
function setSource(option) {
  source = option;
  $('filterLabel').textContent = option;
  render();
}
function updateJump() {
  const list = $('messages');
  $('jump').hidden = list.scrollHeight - list.scrollTop - list.clientHeight < 24;
}
$('messages').onscroll = updateJump;
$('jump').onclick = () => {
  const messages = $('messages');
  messages.scrollTo({top: messages.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
};
$('channelNotice').onclose = () => $('filter').focus();
$('filter').onclick = () => showMenu($('filter'), ['All', 'Viktor app', 'Slack DMs'], setSource);
const modelPresets = ['Balanced', 'Smart', 'Ultra'];
const customModels = {
  Anthropic: ['Claude Fable 5.1', 'Claude Fable 5.2', 'Claude Opus 5.5', 'Claude Sonnet 5.5'],
  OpenAI: ['GPT-6 Astra', 'GPT-6.2 Astra', 'GPT-6.1 Sol', 'GPT-6.2 Sol', 'GPT-6.1 Terra', 'GPT-6 Luna'],
  Google: ['Gemini 4 Neon']
};
let presetIndex = 1;
let customModel = '';
function chooseModel(label) {
  $('modelLabel').textContent = label;
  $('model').setAttribute('aria-label', 'Model: ' + label + '. Click to change.');
}
function positionModelMenu() {
  const menu = $('menu');
  const rect = $('model').getBoundingClientRect();
  menu.style.left = Math.max(4, Math.min(rect.left - 1, innerWidth - menu.offsetWidth - 8)) + 'px';
  menu.style.top = Math.max(4, rect.top - menu.offsetHeight - 8) + 'px';
}
function renderModelMenu(custom = false) {
  const menu = $('menu');
  menu.replaceChildren();
  if (custom) {
    const header = document.createElement('header');
    button('‹ Back', () => renderModelMenu(), header).setAttribute('aria-label', 'Back');
    const title = document.createElement('h2');
    title.textContent = 'Choose a model';
    header.append(title);
    const search = document.createElement('input');
    search.type = 'search';
    search.placeholder = 'Filter models';
    search.setAttribute('aria-label', 'Filter models');
    const results = document.createElement('div');
    results.className = 'model-results';
    menu.append(header, search, results);
    search.oninput = () => {
      results.replaceChildren();
      for (const [provider, models] of Object.entries(customModels)) {
        const matches = models.filter(model => model.toLowerCase().includes(search.value.trim().toLowerCase()));
        if (!matches.length) continue;
        const group = document.createElement('div');
        group.setAttribute('role', 'group');
        group.setAttribute('aria-label', provider);
        paragraph(provider, group);
        for (const model of matches) {
          button(model, () => {
            customModel = model;
            chooseModel(model);
            closeMenu();
            $('model').focus();
          }, group);
        }
        results.append(group);
      }
      if (!results.childElementCount) paragraph('No models found', results);
      positionModelMenu();
    };
    search.oninput();
    search.focus();
    return;
  }
  const kicker = document.createElement('p');
  kicker.className = 'model-kicker';
  kicker.textContent = 'Workspace default';
  menu.append(kicker);
  const preset = document.createElement('section');
  preset.className = 'model-preset';
  menu.append(preset);
  const presetChoice = button('Preset', () => updatePreset(presetIndex), preset);
  presetChoice.className = 'model-radio';
  paragraph('Strong on everyday tasks and most workflows.', preset);
  const info = document.createElement('p');
  info.className = 'model-info';
  preset.append(info);
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '0';
  slider.max = '2';
  slider.step = '1';
  slider.setAttribute('aria-label', 'Preset');
  preset.append(slider);
  const labels = document.createElement('div');
  labels.className = 'model-labels';
  preset.append(labels);
  for (const [index, label] of modelPresets.entries()) button(label, () => updatePreset(index), labels);
  const customChoice = button(customModel || 'Custom model', () => renderModelMenu(true), menu);
  customChoice.className = 'model-radio model-custom';
  customChoice.setAttribute('aria-haspopup', 'dialog');
  customChoice.setAttribute('aria-label', customModel || 'Custom model');
  const footnote = document.createElement('p');
  footnote.className = 'model-footnote';
  footnote.textContent = 'Switching to a different model mid-chat re-reads the whole thread, which uses more credits.';
  menu.append(footnote);
  function paintPreset() {
    slider.value = presetIndex;
    slider.setAttribute('aria-valuetext', modelPresets[presetIndex]);
    slider.style.setProperty('--preset-progress', presetIndex * 50 + '%');
    info.textContent = presetIndex === 1 ? 'Claude Opus 5.5 (Medium)' : modelPresets[presetIndex];
    presetChoice.setAttribute('aria-pressed', String(!customModel));
    customChoice.setAttribute('aria-pressed', String(Boolean(customModel)));
    for (const [index, label] of [...labels.children].entries()) label.setAttribute('aria-pressed', String(index === presetIndex && !customModel));
  }
  function updatePreset(index) {
    presetIndex = index;
    customModel = '';
    chooseModel(modelPresets[index]);
    paintPreset();
  }
  slider.oninput = () => updatePreset(Number(slider.value));
  paintPreset();
  positionModelMenu();
  presetChoice.focus();
}
$('model').onclick = () => {
  const active = !$('menu').hidden && menuTrigger === $('model');
  closeMenu();
  if (active) return;
  menuTrigger = $('model');
  menuTrigger.setAttribute('aria-expanded', 'true');
  const menu = $('menu');
  menu.className = 'model-menu';
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-label', 'Choose a model');
  menu.onkeydown = null;
  menu.hidden = false;
  renderModelMenu();
};
$('details').onclick = () => paneView ? closePanel() : openPane('Contents');
$('closePane').onclick = () => { closePanel(); $('details').focus(); };
$('attach').onclick = () => $('picker').click();
$('picker').onchange = () => {
  attachments = Array.from($('picker').files, file => file.name);
  $('files').replaceChildren(document.createTextNode(attachments.join(', ')));
  $('files').hidden = !attachments.length;
  if (attachments.length) button('Odebrat', () => { $('picker').value = ''; $('picker').onchange(); }, $('files'));
};
$('composer').onsubmit = event => {
  event.preventDefault();
  const text = $('draft').value.trim();
  if (!text && !attachments.length) return;
  const content = [text, ...attachments.map(name => 'Příloha · ' + name)].filter(Boolean).join('\n');
  if (replyingTo) {
    replyingTo.replies.push({text: content, mine: true});
    openThread(replyingTo);
  } else {
    conversations.get(active).push({id: String(Date.now()), source:'Viktor app', mine:true, text:content, files:attachments, replies:[]});
    if (source === 'Slack DMs') setSource('Viktor app');
  }
  persist();
  replyingTo = null;
  $('reply').hidden = true;
  $('draft').value = '';
  $('draft').oninput();
  $('picker').value = '';
  $('picker').onchange();
  render();
  $('messages').scrollTop = $('messages').scrollHeight;
};
$('threadContents').onclick = () => openPane('Contents', false);
$('threadTab').onclick = () => openPane('Thread', false);
$('closeThreadTab').onclick = () => {
  threadId = '';
  openPane(profileOpen ? 'Profile' : 'Contents', false);
};
$('profileTab').onclick = () => openPane('Profile', false);
$('closeProfileTab').onclick = () => {
  profileOpen = false;
  openPane(threadId ? 'Thread' : 'Contents', false);
};
$('pinThread').onclick = () => {
  const item = conversations.get(active).find(entry => entry.id === threadId);
  if (pinnedThreads.has(item)) pinnedThreads.delete(item);
  else pinnedThreads.add(item);
  $('pinThread').setAttribute('aria-pressed', String(pinnedThreads.has(item)));
  $('pinThread').setAttribute('aria-label', pinnedThreads.has(item) ? 'Unpin thread' : 'Pin thread');
};
$('splitThread').onclick = () => showMenu($('splitThread'), ['Split right', 'Split left'], option => {
  const panel = $('pane');
  const contents = $('splitContents');
  contents.replaceChildren();
  const heading = document.createElement('h2');
  heading.textContent = 'Contents';
  contents.append(heading);
  renderContents(contents);
  contents.hidden = false;
  panel.classList.toggle('split-left', option === 'Split right');
  panel.classList.add('thread-split');
});
$('expandThread').onclick = () => {
  const expanded = $('pane').classList.toggle('thread-expanded');
  $('expandThread').setAttribute('aria-label', expanded ? 'Show chat' : 'Expand');
};
const paneResize = $('paneResize');
const maxPaneWidth = () => Math.min(850, $('pane').parentElement.clientWidth - 280);
function resizePane(width) {
  const value = Math.max(320, Math.min(maxPaneWidth(), width));
  $('pane').parentElement.style.setProperty('--pane-width', value + 'px');
  paneResize.setAttribute('aria-valuenow', value);
}
paneResize.onpointerdown = event => {
  paneResize.setPointerCapture(event.pointerId);
  paneResize.onpointermove = move => resizePane($('pane').getBoundingClientRect().right - move.clientX);
  paneResize.onlostpointercapture = () => { paneResize.onpointermove = null; };
};
paneResize.onkeydown = event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  resizePane($('pane').offsetWidth + (event.key === 'ArrowLeft' ? 16 : -16));
};
function updateThreadJump() {
  const body = $('paneBody');
  $('threadJump').hidden = paneView !== 'Thread' || body.scrollHeight - body.scrollTop - body.clientHeight < 24;
}
$('paneBody').onscroll = updateThreadJump;
$('threadJump').onclick = () => {
  const body = $('paneBody');
  body.scrollTo({top: body.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
};
$('threadAttach').onclick = () => $('threadFiles').click();
$('threadDictate').onclick = () => $('voiceNotice').showModal();
$('threadFiles').onchange = () => {
  $('threadFileNames').textContent = Array.from($('threadFiles').files, file => file.name).join(', ');
  $('threadDraft').oninput();
};
$('threadDraft').oninput = () => {
  $('threadComposer').querySelector('button[type="submit"]').disabled = !$('threadDraft').value.trim() && !$('threadFiles').files.length;
};
$('threadDraft').onkeydown = event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    $('threadComposer').requestSubmit();
  }
};
$('threadComposer').onsubmit = event => {
  event.preventDefault();
  const draft = $('threadDraft');
  const text = [draft.value.trim(), ...Array.from($('threadFiles').files, file => 'Attachment · ' + file.name)].filter(Boolean).join('\n');
  if (!text) return;
  const item = conversations.get(active).find(entry => entry.id === threadId);
  item.replies.push({text, mine: true});
  persist();
  draft.value = '';
  $('threadFiles').value = '';
  $('threadFiles').onchange();
  openPane('Thread', false);
  render();
  const body = $('paneBody');
  body.scrollTop = body.scrollHeight;
  updateThreadJump();
  draft.focus();
};
$('draft').onkeydown = event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    $('composer').requestSubmit();
  }
};
$('saveProject').onclick = () => {
  const name = $('projectName').value.trim();
  if (!name) return $('projectName').focus();
  if (!conversations.has(name)) conversations.set(name, []);
  persist();
  $('newProject').close();
  $('projectName').value = '';
  select(name);
};
$('projectName').onkeydown = event => { if (event.key === 'Enter') $('saveProject').click(); };
$('cancelProject').onclick = () => $('newProject').close();
document.querySelectorAll('[data-nav]').forEach(item => {
  item.onclick = () => {
    document.querySelector('[data-nav][aria-current=true]')?.removeAttribute('aria-current');
    item.setAttribute('aria-current', 'true');
    if (item.dataset.nav === 'Jobs') select(conversations.keys().next().value);
    else openPane(item.dataset.nav);
  };
});
document.addEventListener('click', event => {
  const path = event.composedPath();
  if (!path.includes($('menu')) && !path.includes(menuTrigger)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
  if (!$('menu').hidden) { closeMenu(); menuTrigger.focus(); }
  else if (paneView) { closePanel(); $('details').focus(); }
});
window.addEventListener('resize', () => { closeMenu(); updateJump(); updateThreadJump(); });
$('gmailPreview').onclose = () => { $('gmailZoom').checked = false; };
$('dictate').onclick = () => $('voiceNotice').showModal();
$('draft').oninput = () => { if ($('draft').value.trim()) $('send').textContent = '↑';
  else $('send').innerHTML = voiceIcon; };
$('send').onclick = event => {
  if (!$('draft').value.trim() && !attachments.length) {
    event.preventDefault();
    $('voiceNotice').showModal();
  }
};
projectList();
render();
window.addEventListener('load', () => {
  $('messages').scrollTop = $('messages').scrollHeight;
  updateJump();
});
