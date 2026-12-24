import { type Course, many, match, order, parts, pick, read, sort, spot, table, term, type, words } from '../types';

const PS = 'PS C:\\> ';

export const shell: Course = {
  id: 'shell',
  stage: 2,
  title: 'The command line',
  line: 'Black window, white text, and nothing to be afraid of',
  thing: 'app',
  color: '#1b1e3c',
  lessons: [
    {
      id: 'shell-start',
      title: 'Your first commands',
      goal: 'move around in the command prompt without a mouse',
      steps: [
        read('Why type at all?', ['A window has a button for what somebody expected you to need. The command line does what you say. It works over slow connections, it is the same on every PC, and you can copy the answer into a ticket.', 'You type a command, press Enter, read the answer. That is all.']),
        parts('Read the prompt', 'It tells you where you are. Everything after the arrow is yours.', [
          ['C:', 'The drive', 'You are on the disk C:.'],
          ['\\Users\\you', 'The folder', 'Commands work in this folder, unless you say otherwise.'],
          ['>', 'Your turn', 'The computer waits for you to type.'],
          [' dir', 'The command', 'What it should do. This one lists what is in the folder.'],
          [' /a', 'A switch', 'Changes how the command works. /a means: also show hidden files. Switches start with a slash, or in newer tools with a dash.'],
        ]),
        read('Six commands to walk around', 'Capital letters do not matter.', {
          show: table(['Command', 'Does'], ['dir', 'List this folder'], ['cd Documents', 'Go into a folder'], ['cd ..', 'Go one up'], ['type notes.txt', 'Show a text file'], ['cls', 'Clean the screen'], ['help', 'List of commands']),
        }),
        type('You are in C:\\Users\\you. List what is in this folder.', ['dir'], 'Directory. DIR lists files, folders, sizes and dates.', { prompt: 'C:\\Users\\you>', hint: 'Three letters, short for directory', out: [' Directory of C:\\Users\\you', '', '24/12/2026  08:01    <DIR>    Desktop', '24/12/2026  08:01    <DIR>    Documents', '23/12/2026  17:44         212 notes.txt'] }),
        type('Go into the folder Documents.', ['cd documents', 'chdir documents', 'cd .\\documents'], 'Change directory. Type the first letters and press Tab, and it finishes the name for you.', { prompt: 'C:\\Users\\you>', hint: 'Change directory, two letters, then the name' }),
        type('And back up again.', ['cd ..', 'cd..', 'chdir ..'], 'Two dots mean: the folder above this one.', { prompt: 'C:\\Users\\you\\Documents>', hint: 'cd, and then two dots' }),
        read('Three keys that make you fast', ['Tab finishes names for you. Arrow up brings back the last command. Ctrl + C stops something that does not want to end.', 'And if a name has a space in it, put it in quotation marks: cd "My reports".']),
        pick('You typed ping with -t and now it runs forever. How do you stop it?', ['Ctrl + C', 'In a console, Ctrl + C means stop, not copy. It works for nearly everything.'], [
          ['Close the window', 'It works. You also lose everything in it.'],
          ['Escape', 'Clears the line you are typing. It does not stop a running command.'],
          ['Turn the PC off', 'Very thorough.'],
        ]),
        words('Words for this lesson', {
          'Command prompt': 'The classic black window, cmd.',
          PowerShell: 'The newer one, blue or black, with far more power.',
          Terminal: 'The app that shows both of them in tabs.',
          Switch: 'An extra like /all that changes what a command does. Also called parameter or flag.',
          Elevated: 'Started as administrator. Some commands only work there.',
        }),
      ],
      then: { mission: 'walk' },
    },
    {
      id: 'shell-ipconfig',
      title: 'ipconfig, line by line',
      goal: 'read an ipconfig /all like a doctor reads an X-ray',
      steps: [
        read('The first thing you type', ['Whenever the network is strange: ipconfig. With /all it tells you the full story.', 'Do not read all of it. Look for four lines.']),
        read('A healthy one', 'This is what normal looks like. Take a good look, so that you notice when it is not.', {
          show: term('C:\\>ipconfig /all', 'Ethernet adapter Ethernet:', '   Physical Address. . . : 00-1A-2B-3C-4D-5E', '   DHCP Enabled. . . . . : Yes', '   IPv4 Address. . . . . : 10.20.3.57', '   Subnet Mask . . . . . : 255.255.255.0', '   Default Gateway . . . : 10.20.3.1', '   DHCP Server . . . . . : 10.20.0.10', '   DNS Servers . . . . . : 10.20.0.10', '                           10.20.0.11'),
        }),
        spot('Office PC. The intranet does not open, websites do. Which line?', ['   DHCP Enabled. . . . . : Yes', '   IPv4 Address. . . . . : 10.20.3.61', '   Default Gateway . . . : 10.20.3.1', '   DNS Servers . . . . . : 1.1.1.1'], 3, 'A public DNS server does not know the company names. Somebody typed it in by hand.'),
        spot('This one has nothing at all. Which line?', ['Ethernet adapter Ethernet:', '   Media State . . . . . : Media disconnected', '   DHCP Enabled. . . . . : Yes'], 1, 'Media disconnected means: no cable, or a dead one, or a dead port. No command will help until the light comes on.'),
        spot('At home, VPN is on, files01 cannot be found. Which line made you smile?', ['   IPv4 Address. . . . . : 192.168.1.23', '   Default Gateway . . . : 192.168.1.1', '   DNS Servers . . . . . : 192.168.1.1', 'PPP adapter VPN: Media disconnected'], 3, 'The user thinks that VPN is on. The PC knows better.'),
        read('The four switches', 'You will use all of them this month.', {
          show: table(['Command', 'When'], ['ipconfig /all', 'You want everything'], ['ipconfig /release', 'Give the address back'], ['ipconfig /renew', 'Ask for a new one'], ['ipconfig /flushdns', 'Forget remembered names']),
        }),
        match('Which one?', { '/all': 'Show DNS server and MAC address', '/renew': 'Ask DHCP for an address', '/flushdns': 'A server got a new address', '/release': 'Give the address back' }, 'release and renew go together, in this order.'),
        type('You need the MAC address of this PC. Which command?', ['ipconfig /all', 'getmac'], 'It is in the line called Physical Address. getmac shows it as well.', { hint: 'The one that shows everything' }),
        many('What does ipconfig /all tell you?', ['If the address came from DHCP', 'Which DNS server is used', 'The MAC address', 'The gateway'], ['If the gateway is alive', 'How fast the internet is', 'The Wi-Fi password'], 'It shows settings, not health. For health you need ping.'),
      ],
      then: { mission: 'lonely' },
      ask: { q: 'You run ipconfig. What do you look at?', hits: ['Address: right network, 169.254, or 192.168 at home', 'Gateway present', 'DNS server internal or public', 'Media disconnected means cable or port'] },
    },
    {
      id: 'shell-ping',
      title: 'ping and tracert',
      goal: 'find the spot where the connection breaks',
      steps: [
        read('Are you there?', ['ping sends a small packet and waits for it to come back. "Reply" means: I am here. The time tells you how far away, or how busy.', 'Under 5 ms is next door. 10 to 40 is your country. 200 is another continent, or a satellite.']),
        read('Four pings from inside to outside', 'The first one that fails tells you where the wall is.', {
          show: table(['Ping', 'If it works, this is fine'], ['127.0.0.1', 'The network software on this PC'], ['10.20.3.1 (gateway)', 'Cable, port, address'], ['8.8.8.8', 'The way to the internet'], ['example.com', 'DNS']),
        }),
        order('Ping from inside to outside', ['127.0.0.1', 'The gateway', 'An address on the internet', 'A name on the internet'], 'With a bit of practice you start in the middle, at the gateway, and save two of them.'),
        sort('Where is the wall?', { 'Inside the building': ['Gateway does not answer', 'Destination host unreachable, from your own address'], 'Outside or at the edge': ['Gateway answers, 8.8.8.8 does not'], DNS: ['8.8.8.8 answers, the name is not found'] }, 'Three results, three teams to call. That is why the network people love a ticket with pings in it.'),
        type('Ping the gateway 10.20.3.1.', ['ping 10.20.3.1'], 'Four replies, one millisecond. Cable, port and address are fine.', { hint: 'ping and the number', out: ['Reply from 10.20.3.1: bytes=32 time=1ms TTL=64', 'Reply from 10.20.3.1: bytes=32 time<1ms TTL=64', '', 'Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)'] }),
        read('No answer does not mean dead', ['Many firewalls ignore pings on purpose. So "Request timed out" from a website may mean nothing at all.', 'A reply proves that something is there. Silence proves nothing.']),
        pick('ping to the company website: "Request timed out". The website opens in the browser. Why?', ['A firewall in front of it ignores pings', 'The website itself is fine. Trust what the user needs, not the tool.'], [
          ['ping is broken', 'It did its job.'],
          ['The browser shows an old copy', 'Reload the page. Still there? Then no.'],
          ['The website is about to crash', 'ping cannot see the future.'],
        ]),
        read('Who is on the way?', ['tracert shows every router between you and the target, with times. The line where it stops, or where the times jump, is where you look.', 'Stars in the middle are normal, some routers do not like to answer. Stars from one line until the end are the interesting ones.'], {
          show: term('C:\\>tracert 8.8.8.8', '  1    <1 ms    <1 ms   10.20.3.1', '  2     1 ms     1 ms   10.20.0.1', '  3     *        *      Request timed out.', '  4     *        *      Request timed out.', '  5     *        *      Request timed out.'),
        }),
        pick('What does that tracert tell you?', ['It gets to the second router inside the company, and then nothing', 'The PC is fine, the floor is fine. The edge of the company, or the line to the provider, is not.'], [
          ['The PC has a virus', 'It has two very healthy hops.'],
          ['The cable is loose', 'Then not even line one would answer.'],
          ['Google is down', 'Then hop three and four would still show up.'],
        ]),
        type('Show the way to example.com, router by router.', ['tracert example.com'], 'On Mac and Linux it is called traceroute.', { hint: 'trace route, squeezed into seven letters' }),
      ],
      then: { mission: 'halves' },
      ask: { q: 'How do you use ping to narrow down a network problem?', hits: ['Gateway, outside IP, outside name', 'What each failure means', 'Silence proves nothing, firewalls drop ping', 'tracert to see where it stops'] },
    },
    {
      id: 'shell-process',
      title: 'Processes and services',
      goal: 'stop what hangs, and restart what sleeps',
      steps: [
        read('Without a window', ['Sometimes Task Manager does not open, or you only have a command line on a PC far away. The same things have commands.']),
        read('Two pairs', 'One for programs, one for services.', {
          show: table(['Command', 'Does'], ['tasklist', 'List running processes'], ['taskkill /im name.exe /f', 'End it by name, with force'], ['taskkill /pid 7716', 'End it by number'], ['net stop spooler', 'Stop a service'], ['net start spooler', 'Start it again'], ['sc query spooler', 'Ask how it is doing']),
        }),
        type('Outlook hangs and does not react. End OUTLOOK.EXE by name, with force.', ['taskkill /im outlook.exe /f', 'taskkill /f /im outlook.exe'], 'im stands for image name, f for force. Unsaved text is gone, so ask first.', { hint: 'taskkill, then /im with the name, then /f', out: ['SUCCESS: The process "OUTLOOK.EXE" with PID 7716 has been terminated.'] }),
        pick('Three processes have the same name and only one of them hangs. What do you use?', ['taskkill /pid with its number', 'Every process has its own number. The name would hit all three.'], [
          ['taskkill /im', 'That ends all three.'],
          ['shutdown /r', 'It ends everything, including your chances.'],
        ]),
        read('Clean out the printer queue', ['The most famous repair in support. A job is stuck, and it will not go away. The waiting line is just a folder with files, and the spooler service sits on it.', 'So: service off, files away, service on.'], {
          show: term('C:\\>net stop spooler', 'C:\\>del /q C:\\Windows\\System32\\spool\\PRINTERS\\*', 'C:\\>net start spooler'),
        }),
        order('Free a stuck print queue', ['Stop the spooler service', 'Delete the files in the PRINTERS folder', 'Start the spooler service', 'Print a test page'], 'If the service is still running, Windows does not let you delete the files.'),
        type('Stop the print spooler.', ['net stop spooler', 'sc stop spooler'], 'You need an elevated prompt for this one.', { hint: 'net, then the word for ending, then spooler', out: ['The Print Spooler service is stopping.', 'The Print Spooler service was stopped successfully.'] }),
        type('Files are deleted. Bring it back.', ['net start spooler', 'sc start spooler'], 'Do not forget this step. A stopped spooler looks as if every printer had disappeared.', { hint: 'The opposite of stop', out: ['The Print Spooler service is starting.', 'The Print Spooler service was started successfully.'] }),
        read('Who opened that door?', ['netstat -ano shows all connections, with the number of the process at the end. Look up the number with tasklist, and you know who is talking.', 'Handy when somebody says "port already in use", or when something calls home that should not.'], { show: term('C:\\>netstat -ano | findstr :8080', '  TCP  0.0.0.0:8080   0.0.0.0:0   LISTENING   6120', '', 'C:\\>tasklist /fi "pid eq 6120"', 'java.exe                      6120') }),
      ],
      then: { mission: 'queue' },
      ask: { q: 'How do you clear a stuck print queue from the command line?', hits: ['net stop spooler', 'Delete files in System32\\spool\\PRINTERS', 'net start spooler, test page', 'Then find out which job or driver caused it'] },
    },
    {
      id: 'shell-repair',
      title: 'Repair tools',
      goal: 'use the four repair commands, and know what each one repairs',
      steps: [
        read('Four healers', 'Run them in a prompt that was started as administrator.', {
          show: table(['Command', 'Repairs'], ['DISM /Online /Cleanup-Image /RestoreHealth', 'The storeroom with fresh copies of Windows files'], ['sfc /scannow', 'Damaged system files, with parts from the storeroom'], ['chkdsk C: /f', 'The table of contents of the disk'], ['gpupdate /force', 'Missing company rules']),
        }),
        type('Check all protected system files and repair what is broken.', ['sfc /scannow'], 'System file checker, scan now. Takes ten minutes or so. If it finds something it cannot repair, run DISM and then this again.', { hint: 'Three letters, then a slash and "scan now" in one word', out: ['Verification 100% complete.', '', 'Windows Resource Protection did not find any integrity violations.'] }),
        read('What does it say?', ['"Did not find any integrity violations": the files are fine, look somewhere else.', '"Found corrupt files and successfully repaired them": restart and test. "Unable to fix some of them": DISM first, then again.']),
        pick('Microsoft recommends an order for DISM and sfc. Which one?', ['DISM first, then sfc', 'DISM fills the storeroom with clean parts, from Windows Update. Then sfc takes parts out of it.'], [
          ['sfc first, then DISM', 'Many websites say so. If the storeroom is damaged, sfc repairs broken with broken.'],
          ['Both at once', 'They would get into each other\'s way.'],
          ['Only one of them', 'They do different jobs.'],
        ]),
        read('chkdsk needs the disk for itself', ['It repairs the file system, the list of what is where. For C: it cannot work while Windows is running, so it asks if it should do it at the next start.', 'On a big hard disk that can take hours. Do not start it at two in the afternoon on somebody\'s only laptop. And if the disk is dying, save the files first.']),
        pick('A laptop makes clicking noises and files disappear. The colleague wants to run chkdsk /r. What do you say?', ['Copy the data off first, the disk is dying', 'chkdsk /r reads every single spot. For a dying disk that can be the last thing it does.'], [
          ['Good idea, start it', 'It may work. It may also be the end of the holiday photos.'],
          ['Defragment first', 'Even more work for a sick disk.'],
          ['Wait and see', 'It will not get better.'],
        ]),
        match('Which tool?', { 'Windows itself behaves strangely, apps crash': 'DISM, then sfc', 'Disk errors in the event log': 'chkdsk', 'New policy did not arrive': 'gpupdate /force', 'Old address in memory': 'ipconfig /flushdns' }, 'Do not run all four just because you can. Know what you expect from each one.'),
        type('Restart this PC from the command line, right now.', ['shutdown /r /t 0', 'shutdown -r -t 0', 'shutdown /t 0 /r'], '/r for restart, /t 0 for zero seconds. With /s it shuts down. Check twice on which computer you are typing!', { hint: 'shutdown, /r for restart, /t with the seconds' }),
      ],
      then: { mission: 'repair' },
    },
    {
      id: 'shell-ps',
      title: 'PowerShell, first steps',
      goal: 'read a PowerShell command, and guess ones you have never seen',
      steps: [
        read('Verb, dash, noun', ['PowerShell commands are called cmdlets, and they are built like tiny sentences: Get-Service. Restart-Computer. Stop-Process.', 'If you know the verbs, you can guess half of it. Get only looks. Set, Remove, Stop and Restart change something.']),
        match('Guess what it does', { 'Get-Process': 'Shows running programs', 'Restart-Service': 'Restarts a service', 'Test-NetConnection': 'Ping, and can check a port', 'Get-Content': 'Shows what is in a file', 'Get-Help': 'Explains a command' }, 'You could read all of them without ever having seen them. That is the idea.'),
        sort('Safe to try, or careful?', { 'Only looks': ['Get-Service', 'Get-Process', 'Test-NetConnection', 'Get-ADUser'], 'Changes something': ['Stop-Process', 'Remove-Item', 'Set-ADAccountPassword', 'Restart-Computer'] }, 'Get, Test, Find, Measure: relax. Set, Remove, Stop, New: read twice.'),
        type('List all services on this PC.', ['get-service'], 'Status, name and display name. The old commands work here as well: ipconfig and ping do not care where you type them.', { prompt: PS, hint: 'Get, a dash, and what you want', out: ['Status   Name       DisplayName', '------   ----       -----------', 'Running  Dhcp       DHCP Client', 'Running  Dnscache   DNS Client', 'Stopped  Spooler    Print Spooler'] }),
        parts('A command with everything', 'Tap the pieces.', [
          ['Restart-Service', 'Cmdlet', 'Verb and noun: what to do, and with what.'],
          [' -Name', 'Parameter', 'Says what comes next. Starts with a dash.'],
          [' Spooler', 'Value', 'The service we mean.'],
          [' -Verbose', 'Switch', 'No value needed. Tells you what it is doing.'],
        ]),
        type('Restart the print spooler.', ['restart-service spooler', 'restart-service -name spooler', 'get-service spooler | restart-service'], 'One line instead of net stop and net start.', { prompt: PS, hint: 'Restart, dash, Service, and its name' }),
        read('What if...', ['Many commands that change things know the switch -WhatIf. It tells you what would happen, and does not do it.', 'It is the best safety belt you will ever get for free.'], { show: { k: 'term', lines: ['PS C:\\> Remove-Item C:\\Temp\\* -WhatIf', 'What if: Performing the operation "Remove File" on target', '"C:\\Temp\\setup.log".'] } }),
        pick('You found a command online that starts with Remove-. What do you do before you press Enter?', ['Read it, understand every part, and add -WhatIf first', 'And if you cannot explain it to a colleague, do not run it.'], [
          ['Run it on the user\'s PC to see', 'You will see.'],
          ['Run it as administrator, to be sure', 'Now it can remove even more.'],
          ['Trust it, it has a green tick', 'Green ticks do not work on your PC.'],
        ]),
        type('You forgot how Get-Service works. Ask for help on it.', ['get-help get-service', 'help get-service', 'get-service -?'], 'Add -Examples and you only get examples, which is what everybody really wants.', { prompt: PS, hint: 'Get-Help, and then the name of the command' }),
      ],
      then: { mission: 'psfirst' },
    },
    {
      id: 'shell-pipe',
      title: 'The pipe',
      goal: 'let commands work together, and unlock fifty accounts in one line',
      steps: [
        read('One hands it to the next', ['The sign | is called a pipe. The result of the left side goes into the right side.', 'Get all services, keep the stopped ones, sort them. Three small tools, one line, no clicking.']),
        parts('Read it from left to right', 'Which services are stopped?', [
          ['Get-Service', 'All services', 'A list with a few hundred lines.'],
          [' | ', 'Pipe', 'Take the list, and give it to the next one.'],
          ['Where-Object', 'Filter', 'Keep only the ones that fit.'],
          [' Status -eq', 'The question', 'Is the status equal to... -eq means equal, -ne not equal, -gt greater than, -like similar to.'],
          [' Stopped', 'The answer we want', 'Only stopped services come out at the end.'],
        ]),
        match('Links in the chain', { 'Where-Object': 'Keep what fits', 'Sort-Object': 'Put in order', 'Select-Object': 'Only some columns or the first few', 'Measure-Object': 'Count or add up', 'Export-Csv': 'Save as a table for Excel' }, 'Get, filter, sort, select. Most useful one-liners are built like that.'),
        order('Build it: the five processes that eat the most memory', ['Get-Process', '| Sort-Object WorkingSet -Descending', '| Select-Object -First 5'], 'First everything, then in order, then the top five.'),
        read('Locked accounts', ['Now the part that makes you popular. With the Active Directory module, one line finds everybody who is locked out. A second one unlocks them.', 'In real life you still check who is calling. But after a big mess on a Monday morning, this line is gold.'], { show: { k: 'term', lines: ['PS C:\\> Search-ADAccount -LockedOut | Select-Object Name', '', 'Name', '----', 'Bea Santos', 'Ramon Cruz', '', 'PS C:\\> Unlock-ADAccount -Identity bsantos'] } }),
        type('Unlock the account rcruz.', ['unlock-adaccount rcruz', 'unlock-adaccount -identity rcruz'], 'No output means that it worked. Commands are like that: no news is good news.', { prompt: PS, hint: 'Unlock, dash, ADAccount, and the name' }),
        spot('One of these lines should make you stop. Which one?', ['Get-ADUser bsantos -Properties LockedOut', 'Get-ADUser -Filter * | Disable-ADAccount', 'Search-ADAccount -LockedOut', 'Unlock-ADAccount bsantos'], 1, 'The star means everybody. This line locks out the whole company, including you.'),
        many('What makes a script safe to run on many PCs?', ['Try it on one first', 'Use -WhatIf', 'Know how to undo it', 'Tell your team'], ['Run it on Friday at five', 'Copy it from a video', 'Start with the CEO'], 'A mistake with the mouse hits one PC. A mistake in a script hits all of them, at the same speed.'),
        read('You do not need to be a programmer', ['Nobody expects scripts from you in the first month. But people who can read a line and change a name in it get the interesting tickets.', 'Collect the lines that you use. In a year you have your own toolbox.']),
      ],
      then: { mission: 'pslocked' },
      ask: { q: 'Have you worked with PowerShell?', hits: ['Honest level, with one real example', 'Get- commands to look, -WhatIf before changes', 'Pipe: get, filter, sort, select', 'AD examples: Search-ADAccount, Unlock-ADAccount'] },
    },
  ],
};
