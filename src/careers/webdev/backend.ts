import type { BlankJob, HuntJob } from '../../work/types';

/* The same nine tasks twice: once in C# with ASP.NET Core, once in Java with Spring Boot.
   Neither runs on a phone, so the code has gaps, and below it stands what the server would answer. */

const road = (r: 'cs' | 'java') => ({ road: r, who: 'migs' as const });

/* --------------------------------------------------------------- C# */

export const csHello: BlankJob = {
  kind: 'blank',
  ...road('cs'),
  id: 'web-cs-hello',
  title: 'A receipt in C#',
  brief: 'Your first C#. A small program that prints a receipt. You know everything in there already, it only wears a tie.',
  minutes: 8,
  learn: 'web-cs-start',
  lang: 'C#',
  file: 'Program.cs',
  code: 'var ibos = new Cake("Ibos", 95.50{{1}});\nint pieces = 2;\n\n{{2}} total = ibos.Price * pieces;\n\nif (pieces {{3}} 24)\n    total = total * 0.9m;\n\nConsole.{{4}}({{5}}"{pieces} x {ibos.Name}: {total}");\n\npublic {{6}} Cake(string Name, decimal Price);',
  gaps: [
    { hint: 'The letter that makes a decimal out of 95.50', options: [['m', 1, 'm as in money. Without it, it is a double'], ['f', 0, 'That makes a float. Even less exact'], ['$', 0, 'That belongs in front of a text']] },
    { hint: 'The type for money', options: [['decimal', 1, 'Exact to the last centavo'], ['int', 0, 'Whole numbers only. Half a peso would be lost'], ['string', 0, 'You cannot calculate with a text']] },
    { hint: 'The discount begins with exactly 24 pieces', options: [['>=', 1, 'At least 24'], ['>', 0, 'Then 24 pieces get nothing'], ['=>', 0, 'That is the arrow of a function']] },
    { hint: 'Print a line', accept: ['WriteLine'], why: 'Console.WriteLine, the console.log of C#' },
    { hint: 'So that {total} is filled in', options: [['$', 1, 'In C# the dollar stands in front of the text'], ['@', 0, 'That is for texts with backslashes'], ['&', 0, 'That does nothing here']] },
    { hint: 'One line that describes data', options: [['record', 1, 'Constructor, comparing, printing: all included'], ['void', 0, 'That means: gives back nothing'], ['using', 0, 'That fetches something from another place']] },
  ],
  runs: [{ ask: 'dotnet run', out: '2 x Ibos: 191.00', gaps: [1, 2, 3, 4, 5, 6], bad: 'Build failed. Read the hint of the gap that is marked.' }],
  after: '191.00, with two zeros at the end. decimal remembers them. It is a very tidy type.',
};

export const csFirst: BlankJob = {
  kind: 'blank',
  ...road('cs'),
  id: 'web-cs-first',
  title: 'The first answer from C#',
  brief: 'A server in twelve lines. It should say hello and give out the menu. If you ask for something that is not there, it says so.',
  minutes: 9,
  learn: 'web-cs-api',
  lang: 'C#',
  file: 'Program.cs',
  code: 'var builder =\n    WebApplication.{{1}}(args);\nvar app = builder.Build();\n\nvar menu = new List<Cake>\n{\n    new(1, "Ibos", 95m),\n    new(2, "Lihiya", 110m),\n};\n\napp.{{2}}("/cakes", () => menu);\n\napp.MapGet("/cakes/{{3}}", (int id) =>\n    menu.FirstOrDefault(c => c.Id == id)\n        is { } cake\n            ? Results.Ok(cake)\n            : Results.{{4}}());\n\napp.{{5}}();\n\nrecord Cake(int Id, string Name, decimal Price);',
  gaps: [
    { hint: 'Makes the builder with all the usual settings', options: [['CreateBuilder', 1, 'Every ASP.NET Core app begins with it'], ['NewServer', 0, 'There is no such thing'], ['Start', 0, 'We are not that far yet']] },
    { hint: 'Answers when somebody asks with GET', accept: ['MapGet'], why: 'Address and function, connected' },
    { hint: 'A part of the address that can change, only numbers', options: [['{id:int}', 1, 'Curly brackets, the name, and what it has to be'], [':id', 0, 'That is how Express does it, in JavaScript'], ['[id]', 0, 'That is how Next.js does it']] },
    { hint: '404', options: [['NotFound', 1, 'The number with a name'], ['Error', 0, 'That does not exist, and it would be the wrong message'], ['NoContent', 0, 'That is 204: done, nothing to say']] },
    { hint: 'Start it and keep it running', options: [['Run', 1, 'From here on it waits for requests'], ['Go', 0, 'That is another language altogether'], ['Build', 0, 'It is built already, in line 3']] },
  ],
  runs: [
    { ask: 'GET /cakes', out: '200 OK\n[{"id":1,"name":"Ibos","price":95},\n {"id":2,"name":"Lihiya","price":110}]', gaps: [1, 2, 5], bad: 'No answer. The server does not start.' },
    { ask: 'GET /cakes/2', out: '200 OK\n{"id":2,"name":"Lihiya","price":110}', gaps: [1, 3, 5], bad: '404 Not Found' },
    { ask: 'GET /cakes/99', out: '404 Not Found', gaps: [1, 3, 4, 5], bad: 'Something else than 404.' },
  ],
  after: 'Twelve lines, and it speaks HTTP. In 2005 you needed a folder full of XML for that. Ask me how I know.',
};

export const csGet: BlankJob = {
  kind: 'blank',
  ...road('cs'),
  id: 'web-cs-get',
  title: 'Tours for the front end, in C#',
  brief: 'The page of Pulo Pulo Tours needs real data. A controller with two addresses: all tours, and one of them. You wrote the front end, so you know what it wants.',
  minutes: 12,
  level: 2,
  learn: 'web-cs-ctrl',
  lang: 'C#',
  file: 'ToursController.cs',
  code: '[{{1}}]\n[Route("{{2}}")]\npublic class ToursController(\n    ITourService tours) : {{3}}\n{\n    [HttpGet]\n    public async Task<IEnumerable<TourDto>> All()\n        => await tours.All();\n\n    [HttpGet("{id:int}")]\n    public async Task<ActionResult<TourDto>>\n        One(int id)\n    {\n        var tour = {{4}} tours.Find(id);\n        if (tour is {{5}}) return NotFound();\n        return tour;\n    }\n}',
  gaps: [
    { hint: 'Checks the input by itself and makes neat errors', options: [['ApiController', 1, 'One word, and a lot of comfort'], ['Authorize', 0, 'That would lock the door. Everybody may see the tours'], ['HttpController', 0, 'There is no such thing']] },
    { hint: 'The front end asks for /api/tours', options: [['api/tours', 1, 'The beginning of all addresses in this class'], ['tours/{id}', 0, 'Then the list would need an id as well'], ['ToursController', 0, 'That is the name of the class, not an address']] },
    { hint: 'From here come NotFound() and the others', options: [['ControllerBase', 1, 'Everything for an API, without views'], ['Exception', 0, 'It has not gone wrong yet'], ['ITourService', 0, 'That is what we use, not what we are']] },
    { hint: 'The service needs a moment. Wait without blocking', accept: ['await'], why: 'Without it you would hold the voucher, not the tour' },
    { hint: 'Nothing was found', options: [['null', 1, 'Then 404'], ['0', 0, 'A tour is not a number'], ['""', 0, 'And not an empty text either']] },
  ],
  runs: [
    { ask: 'GET /api/tours', out: '200 OK\n[{"id":1,"name":"Snake Island", ...},\n {"id":2,"name":"Big Lagoon", ...}]', gaps: [1, 2, 3], bad: '404 Not Found. Is the address right?' },
    { ask: 'GET /api/tours/2', out: '200 OK\n{"id":2,"name":"Big Lagoon","price":1500}', gaps: [2, 3, 4], bad: 'Build failed, or a strange object with "result" and "isCompleted" in it.' },
    { ask: 'GET /api/tours/99', out: '404 Not Found', gaps: [2, 3, 4, 5], bad: '204 No Content, or an error.' },
  ],
  after: 'Front end and back end, both by you. There is a word for that on job ads. You may write it on yours now.',
};

export const csPost: BlankJob = {
  kind: 'blank',
  ...road('cs'),
  id: 'web-cs-post',
  title: 'No boat for minus two people, in C#',
  brief: 'Bookings come in as JSON. Somebody has already tried minus two people. Put the rules on the DTO, and answer properly when it works.',
  minutes: 12,
  level: 2,
  learn: 'web-cs-dto',
  lang: 'C#',
  file: 'BookingsController.cs',
  code: 'public record NewBooking(\n    [{{1}}, StringLength(80)]\n    string Name,\n    [{{2}}(1, 10)]\n    int People);\n\n[ApiController]\n[Route("api/bookings")]\npublic class BookingsController(\n    IBookingService bookings) : ControllerBase\n{\n    [{{3}}]\n    public async Task<ActionResult<BookingDto>>\n        Book(NewBooking input)\n    {\n        var b = await bookings.Place({{4}});\n        return {{5}}(\n            nameof(One), new { id = b.Id }, b);\n    }\n}',
  gaps: [
    { hint: 'Must be there', options: [['Required', 1, 'No name, no booking'], ['Key', 0, 'That is for the id in the database'], ['Optional', 0, 'The opposite']] },
    { hint: 'From 1 to 10', accept: ['Range'], why: 'Both ends count' },
    { hint: 'Something new is coming in', options: [['HttpPost', 1, 'POST creates'], ['HttpGet', 0, 'GET must not change anything'], ['HttpDelete', 0, 'We want to win customers']] },
    { hint: 'What goes to the service?', options: [['input', 1, 'What came in, checked already'], ['this', 0, 'That is the controller itself'], ['null', 0, 'A very short booking']] },
    { hint: '201, and where the new thing can be found', options: [['CreatedAtAction', 1, 'Status 201 and the header Location'], ['Ok', 0, '200 is not wrong, but it does not say that something is new'], ['Redirect', 0, 'The app does not want to go anywhere']] },
  ],
  runs: [
    { ask: 'POST /api/bookings\n{ "name": "Tess", "people": 4 }', out: '201 Created\nLocation: /api/bookings/17\n{"id":17,"name":"Tess","people":4}', gaps: [3, 4, 5], bad: '405 Method Not Allowed, or another number than 201.' },
    { ask: 'POST /api/bookings\n{ "name": "Tess", "people": -2 }', out: '400 Bad Request\n"People": ["The field People must be\n between 1 and 10."]', gaps: [2, 3], bad: '201 Created. The boat has two people less than before it left.' },
    { ask: 'POST /api/bookings\n{ "people": 4 }', out: '400 Bad Request\n"Name": ["The Name field is required."]', gaps: [1, 3], bad: '201 Created. For whom?' },
  ],
  after: 'Minus two is not possible any more. The captain says thank you. He had already taken two chairs off the boat.',
};

export const csDi: BlankJob = {
  kind: 'blank',
  ...road('cs'),
  id: 'web-cs-di',
  title: 'Nobody has this job, in C#',
  brief: '"Unable to resolve service for type IBookingService." You know this message. Connect the parts, so that the controller gets its service, and the service its repository.',
  minutes: 10,
  level: 2,
  learn: 'web-cs-di',
  lang: 'C#',
  file: 'Program.cs',
  code: '// Program.cs\nbuilder.Services\n    .{{1}}<IBookingService, {{2}}>();\nbuilder.Services\n    .AddScoped<IBookingRepository,\n               BookingRepository>();\nbuilder.Services.AddControllers();\n\nvar app = builder.Build();\napp.{{3}}();\napp.Run();\n\n// BookingService.cs\npublic class BookingService(\n    {{4}} repo,\n    ILogger<BookingService> log)\n    : IBookingService\n{\n    public async Task<BookingDto> Place(\n        NewBooking input)\n    {\n        var left = await repo.PlacesLeft();\n        if (input.People {{5}} left)\n            throw new BoatIsFull(left);\n        return await repo.Add(input);\n    }\n}',
  gaps: [
    { hint: 'One for each request', options: [['AddScoped', 1, 'The normal case'], ['AddSingleton', 0, 'One for all, and with a database behind it that goes wrong'], ['AddClass', 0, 'There is no such thing']] },
    { hint: 'Who does the job IBookingService?', options: [['BookingService', 1, 'The interface is the job, the class is the worker'], ['IBookingService', 0, 'A job cannot do itself'], ['BookingsController', 0, 'The waiter does not cook']] },
    { hint: 'So that the addresses of the controllers are known', options: [['MapControllers', 1, 'Without it: 404 for everything'], ['UseControllers', 0, 'Nearly. It is called Map'], ['RunControllers', 0, 'They run by themselves when somebody comes']] },
    { hint: 'What does the service need? Ask for the job, not for the person', options: [['IBookingRepository', 1, 'In a test you can hand in another one'], ['BookingRepository', 0, 'It works, but you are glued to it'], ['string', 0, 'Which text?']] },
    { hint: 'The boat is full if more people come than there are places', options: [['>', 1, 'More than what is left'], ['>=', 0, 'Then the last seat always stays empty'], ['<', 0, 'Then only big groups may come']] },
  ],
  runs: [
    { ask: 'dotnet run', out: 'Now listening on: http://localhost:5080', gaps: [1, 2, 4], bad: 'Unhandled exception. Some services are\nnot able to be constructed' },
    { ask: 'POST /api/bookings, 4 people, 4 places left', out: '201 Created', gaps: [3, 5], bad: '404 Not Found, or 409 although there is room.' },
    { ask: 'POST /api/bookings, 5 people, 4 places left', out: '409 Conflict\n"Only 4 places left on this boat."', gaps: [3, 5], bad: '201 Created. Somebody has to swim.' },
  ],
  after: 'It starts. It is always a good moment when it starts. I still get up from my chair every time.',
};

export const csEf: BlankJob = {
  kind: 'blank',
  ...road('cs'),
  id: 'web-cs-ef',
  title: 'Into the database with EF Core',
  brief: 'The bookings only live in memory now. After every restart the boat is empty, and the customers are not amused. Write the repository with EF Core.',
  minutes: 14,
  level: 3,
  learn: 'web-cs-ef',
  lang: 'C#',
  file: 'BookingRepository.cs',
  code: 'public class BookingRepository(BoatDb db)\n    : IBookingRepository\n{\n    public async Task<List<BookingDto>> For(\n        DateOnly day)\n        => await db.Bookings\n            .{{1}}(b => b.Day == day)\n            .OrderBy(b => b.Name)\n            .{{2}}(b => new BookingDto(\n                b.Id, b.Name, b.People))\n            .{{3}}();\n\n    public async Task<Booking> Add(\n        NewBooking input)\n    {\n        var b = new Booking\n        {\n            Name = input.Name,\n            People = input.People,\n        };\n        db.Bookings.{{4}}(b);\n        await db.{{5}}();\n        return b;\n    }\n}',
  gaps: [
    { hint: 'Only the bookings of this day', options: [['Where', 1, 'Becomes WHERE in SQL'], ['Filter', 0, 'That is JavaScript'], ['Find', 0, 'That gets one single row by its key']] },
    { hint: 'Make a DTO of each one', options: [['Select', 1, 'Only these three columns are read from the database'], ['Map', 0, 'JavaScript again'], ['ForEach', 0, 'That gives nothing back']] },
    { hint: 'Ask the database now, and wait for it', options: [['ToListAsync', 1, 'Here the SELECT is really sent'], ['ToList', 0, 'It works, but it blocks a thread while waiting, and cannot be awaited'], ['Count', 0, 'You wanted the bookings, not their number']] },
    { hint: 'Put it on the list of new things', accept: ['Add'], why: 'So far nothing has reached the database' },
    { hint: 'And now really write it', options: [['SaveChangesAsync', 1, 'Now the INSERT goes out, and b gets its id'], ['Commit', 0, 'That is Git'], ['Push', 0, 'Also Git']] },
  ],
  runs: [
    { ask: 'GET /api/bookings?day=2026-05-02', out: '200 OK\n[{"id":17,"name":"Tess","people":4}]\n\nSELECT Id, Name, People FROM Bookings\nWHERE Day = @day ORDER BY Name', gaps: [1, 2, 3], bad: 'Build failed.' },
    { ask: 'POST, restart the server, GET again', out: 'Tess is still there.', gaps: [4, 5], bad: 'An empty list. Tess is standing at the harbor.' },
  ],
  after: 'Restarted four times, Tess is still there. Tess does not know what we are doing with her.',
};

export const csBug: HuntJob = {
  kind: 'hunt',
  ...road('cs'),
  id: 'web-cs-bug',
  title: 'What is wrong in this C# class?',
  brief: 'It compiles. It even works, most of the time. But the auditors have written me a letter. Four lines are dangerous. Find them before the letter becomes longer.',
  minutes: 9,
  level: 3,
  learn: 'web-cs-fault',
  ask: 'Four lines are dangerous. Tap them.',
  lines: ['[HttpGet("search")]', 'public async Task<IActionResult> Search(string name)', '{', '  var sql = $"SELECT * FROM Users WHERE Name = \'{name}\'";', '  var users = await db.Users.FromSqlRaw(sql).ToListAsync();', '  return Ok(users);', '}', 'private const string Password = "suman1961";', 'log.LogInformation("Search for {Name}", name);', 'if (user is null) return Unauthorized();', 'catch (Exception e) { return StatusCode(500, e.ToString()); }', '[Authorize(Roles = "Admin")]'],
  wrong: [
    { at: 3, why: 'A text from outside is glued into SQL. With one quote you can read everything. Use Where, or FromSql with a parameter.' },
    { at: 5, why: 'The rows go out as they are, with password hashes and everything else. Make a DTO.' },
    { at: 7, why: 'A password in the code, so it is in Git. Into the environment or a vault, and change it.' },
    { at: 10, why: 'The whole exception goes to the client: tables, paths, versions. Into the log with it, and outside only "something went wrong".' },
  ],
  after: 'I have written back to the auditors. "All four are repaired." They have answered with a smiley. An auditor. With a smiley.',
};

export const csAuth: BlankJob = {
  kind: 'blank',
  ...road('cs'),
  id: 'web-cs-auth',
  title: 'This is not your booking, in C#',
  brief: 'You change the 17 in the address to 18 and see the booking of a stranger. Close that. Logged in, own bookings only, and the full list only for admins.',
  minutes: 12,
  level: 3,
  learn: 'web-cs-auth',
  lang: 'C#',
  file: 'BookingsController.cs',
  code: '[ApiController]\n[Route("api/bookings")]\n[{{1}}]\npublic class BookingsController(\n    IBookingService bookings) : ControllerBase\n{\n    private string Me => User.FindFirstValue(\n        ClaimTypes.NameIdentifier)!;\n\n    [HttpGet]\n    [Authorize({{2}} = "Admin")]\n    public Task<List<BookingDto>> All()\n        => bookings.All();\n\n    [HttpGet("{id:int}")]\n    public async Task<ActionResult<BookingDto>>\n        One(int id)\n    {\n        var b = await bookings.Find(id);\n        if (b is null || b.UserId {{3}} Me)\n            return {{4}}();\n        return b.ToDto();\n    }\n}\n\n// Program.cs\napp.UseAuthentication();\napp.{{5}}();',
  gaps: [
    { hint: 'The whole class only for people with a login', accept: ['Authorize'], why: 'Closed first. Open only what should be open' },
    { hint: 'Only for a certain role', options: [['Roles', 1, 'Compared with the roles in the token'], ['Name', 0, 'Not a person, a role'], ['Only', 0, 'It would be nice, but it is not called that']] },
    { hint: 'It belongs to somebody else', options: [['!=', 1, 'Not the same user'], ['==', 0, 'Then exactly the owner is locked out'], ['=', 0, 'Then every booking belongs to you. Generous']] },
    { hint: 'What does a stranger get to hear?', options: [['NotFound', 1, 'He does not even learn that booking 18 exists'], ['Ok', 0, 'That is the hole we want to close'], ['Forbid', 0, 'Not wrong. But then he knows that it exists']] },
    { hint: 'After "who are you" comes ...', options: [['UseAuthorization', 1, '... "may you". In this order'], ['UseHttpsRedirection', 0, 'That stands further up'], ['UseStaticFiles', 0, 'That is for pictures']] },
  ],
  runs: [
    { ask: 'GET /api/bookings/17, without a token', out: '401 Unauthorized', gaps: [1, 5], bad: '200 OK. Come in, everybody!' },
    { ask: 'GET /api/bookings/17, as Tess, it is hers', out: '200 OK\n{"id":17,"name":"Tess","people":4}', gaps: [1, 3, 5], bad: '404 Not Found. Tess is confused.' },
    { ask: 'GET /api/bookings/18, as Tess, it is Ramon\'s', out: '404 Not Found', gaps: [3, 4], bad: '200 OK\n{"id":18,"name":"Ramon", ...}' },
    { ask: 'GET /api/bookings, as Tess', out: '403 Forbidden', gaps: [2, 5], bad: 'Build failed, or the whole list.' },
  ],
  after: 'Four requests, four right answers. That is the test that I do on every project first. You would be amazed.',
};

export const csTest: BlankJob = {
  kind: 'blank',
  ...road('cs'),
  id: 'web-cs-test',
  title: 'The boat with the last seat, in C#',
  brief: 'Four places left, four people: that has to work. Five people: not. Write it down as a test, so that nobody ever breaks it again. Also not me.',
  minutes: 12,
  level: 3,
  learn: 'web-cs-test',
  lang: 'C#',
  file: 'BookingServiceTests.cs',
  code: 'public class BookingServiceTests\n{\n    [{{1}}]\n    public async Task The_last_seats_can_be_booked()\n    {\n        var repo = new FakeRepository(left: 4);\n        var service = new BookingService({{2}});\n\n        var b = await service.Place(\n            new NewBooking("Tess", 4));\n\n        Assert.{{3}}(4, b.People);\n    }\n\n    [Fact]\n    public async Task One_too_many_is_refused()\n    {\n        var repo = new FakeRepository(left: 4);\n        var service = new BookingService(repo);\n\n        await Assert.{{4}}<BoatIsFull>(() =>\n            service.Place(\n                new NewBooking("Ramon", {{5}})));\n    }\n}',
  gaps: [
    { hint: 'This method is a test', options: [['Fact', 1, 'xUnit calls it a fact. Something that is true'], ['Test', 0, 'That is NUnit, another library'], ['Try', 0, 'We do not try, we check']] },
    { hint: 'Hand in the false one instead of the database', options: [['repo', 1, 'That is what the constructor is for'], ['null', 0, 'Then it crashes at the first question'], ['db', 0, 'There is no database in here, and that is the point']] },
    { hint: 'It should be the same', accept: ['Equal'], why: 'First what you expect, then what came out' },
    { hint: 'It should go wrong, in exactly this way', options: [['ThrowsAsync', 1, 'The test is green if the exception comes'], ['Fails', 0, 'There is no such thing'], ['Null', 0, 'That checks for null']] },
    { hint: 'One more than there are places', options: [['5', 1, 'The border: 4 works, 5 does not'], ['4', 0, 'That works. So no exception comes, and the test is red'], ['500', 0, 'That would be refused as well, but it would not find a mistake with > and >=']] },
  ],
  runs: [{ ask: 'dotnet test', out: 'Passed!  - Failed: 0, Passed: 2, Total: 2', gaps: [1, 2, 3, 4, 5], bad: 'Failed!  Read the hint of the gap that is marked.' }],
  after: 'I have turned > into >= to see what happens. The test became red at once. I have never been so happy about red.',
};

/* ------------------------------------------------------------- Java */

export const jvHello: BlankJob = {
  kind: 'blank',
  ...road('java'),
  id: 'web-jv-hello',
  title: 'A receipt in Java',
  brief: 'Your first Java. A small program that prints a receipt. Do not be afraid of the long words. They do not bite.',
  minutes: 8,
  learn: 'web-jv-start',
  lang: 'Java',
  file: 'Receipt.java',
  code: '{{1}} Cake(String name, BigDecimal price) {}\n\nvoid main() {\n    var ibos = new Cake("Ibos",\n        new BigDecimal({{2}}));\n    int pieces = 2;\n\n    BigDecimal total = ibos.{{3}}()\n        .multiply(BigDecimal.valueOf(pieces));\n\n    if (ibos.name().{{4}}("Ibos"))\n        IO.println("Good choice!");\n\n    IO.println(pieces + " x " + ibos.name()\n        {{5}} ": " + total);\n}',
  gaps: [
    { hint: 'One line that describes data', options: [['record', 1, 'Constructor, comparing, printing: all included'], ['void', 0, 'That means: gives back nothing'], ['import', 0, 'That fetches something from another place']] },
    { hint: 'Give BigDecimal the number as a text, so that it stays exact', options: [['"95.50"', 1, 'From a text it is exact'], ['95.50', 0, 'That is a double, and already slightly wrong before it arrives'], ['95,50', 0, 'A comma means: two things']] },
    { hint: 'Read the price from the record', accept: ['price'], why: 'Without "get". Records are modern' },
    { hint: 'Compare two texts', options: [['equals', 1, 'Compares the content'], ['==', 0, 'That asks if it is the same object. And it does not even fit in here'], ['is', 0, 'That is Python']] },
    { hint: 'Glue texts together', options: [['+', 1, 'As in JavaScript'], ['&', 0, 'That is for spreadsheets'], ['.', 0, 'That is PHP']] },
  ],
  runs: [{ ask: 'java Receipt.java', out: 'Good choice!\n2 x Ibos: 191.00', gaps: [1, 2, 3, 4, 5], bad: 'error: compilation failed. Read the hint of the gap that is marked.' }],
  after: '191.00, exact to the last centavo. The bookkeeper from the second floor has nodded at me in the elevator.',
};

export const jvFirst: BlankJob = {
  kind: 'blank',
  ...road('java'),
  id: 'web-jv-first',
  title: 'The first answer from Java',
  brief: 'A server in Spring Boot. It should give out the menu, and if you ask for something that is not there, say so.',
  minutes: 9,
  learn: 'web-jv-api',
  lang: 'Java',
  file: 'CakesController.java',
  code: '@{{1}}\n@RequestMapping("/cakes")\nclass CakesController {\n\n    record Cake(long id, String name, int price) {}\n\n    private final List<Cake> menu = List.{{2}}(\n        new Cake(1, "Ibos", 95),\n        new Cake(2, "Lihiya", 110));\n\n    @{{3}}\n    List<Cake> all() {\n        return menu;\n    }\n\n    @GetMapping("/{{4}}")\n    ResponseEntity<Cake> one(\n            @PathVariable long id) {\n        return ResponseEntity.of(menu.stream()\n            .filter(c -> c.id() == id)\n            .{{5}}());\n    }\n}',
  gaps: [
    { hint: 'This class answers requests with data', options: [['RestController', 1, 'What the methods give back becomes JSON'], ['Service', 0, 'That is the cook'], ['SpringBootApplication', 0, 'That is the front door, and there is only one']] },
    { hint: 'A list with these things in it', accept: ['of'], why: 'List.of, and nobody can change it afterwards' },
    { hint: 'Answers GET on the address of the class', options: [['GetMapping', 1, 'Without brackets: exactly /cakes'], ['PostMapping', 0, 'That would be for new cakes'], ['Bean', 0, 'That is for something else']] },
    { hint: 'A part of the address that can change', options: [['{id}', 1, 'The same name as the parameter'], [':id', 0, 'That is how Express does it, in JavaScript'], ['[id]', 0, 'That is how Next.js does it']] },
    { hint: 'The first one, in an Optional', options: [['findFirst', 1, 'If there is none, the Optional is empty, and of(...) makes a 404 out of it'], ['toList', 0, 'Then you have a list, and not one'], ['get', 0, 'Streams do not have that']] },
  ],
  runs: [
    { ask: 'GET /cakes', out: '200 OK\n[{"id":1,"name":"Ibos","price":95},\n {"id":2,"name":"Lihiya","price":110}]', gaps: [1, 2, 3], bad: '404 Not Found' },
    { ask: 'GET /cakes/2', out: '200 OK\n{"id":2,"name":"Lihiya","price":110}', gaps: [1, 4, 5], bad: 'Compilation failure, or 500: missing path variable.' },
    { ask: 'GET /cakes/99', out: '404 Not Found', gaps: [1, 4, 5], bad: 'Something else than 404.' },
  ],
  after: 'Spring says "Started in 1.8 seconds". When I began, you could make a coffee in that time. And drink it.',
};

export const jvGet: BlankJob = {
  kind: 'blank',
  ...road('java'),
  id: 'web-jv-get',
  title: 'Tours for the front end, in Java',
  brief: 'The page of Pulo Pulo Tours needs real data. A controller with two addresses: all tours, and one of them. You wrote the front end, so you know what it wants.',
  minutes: 12,
  level: 2,
  learn: 'web-jv-ctrl',
  lang: 'Java',
  file: 'ToursController.java',
  code: '@RestController\n@RequestMapping("{{1}}")\nclass ToursController {\n    private final TourService tours;\n\n    ToursController({{2}} tours) {\n        this.tours = tours;\n    }\n\n    @GetMapping\n    List<TourDto> all(\n            @{{3}}(required = false) String q) {\n        return tours.search(q);\n    }\n\n    @GetMapping("/{id}")\n    ResponseEntity<TourDto> one(\n            @{{4}} long id) {\n        return tours.find(id)\n            .map(ResponseEntity::ok)\n            .orElse(ResponseEntity.{{5}}()\n                .build());\n    }\n}',
  gaps: [
    { hint: 'The front end asks for /api/tours', options: [['/api/tours', 1, 'The beginning of all addresses in this class'], ['/tours/{id}', 0, 'Then the list would need an id as well'], ['ToursController', 0, 'That is the name of the class, not an address']] },
    { hint: 'What do you need? Spring brings it', accept: ['TourService'], why: 'Constructor injection. No new, no @Autowired' },
    { hint: 'From behind the question mark: ?q=lagoon', options: [['RequestParam', 1, 'And it may be missing'], ['RequestBody', 0, 'That is the JSON of a POST'], ['PathVariable', 0, 'That is a part of the address itself']] },
    { hint: 'From the address itself: /api/tours/2', options: [['PathVariable', 1, 'The {id} becomes a long'], ['RequestParam', 0, 'That would be ?id=2'], ['Id', 0, 'That belongs to the entity']] },
    { hint: '404', options: [['notFound', 1, 'The number with a name'], ['noContent', 0, 'That is 204: done, nothing to say'], ['error', 0, 'There is no such thing']] },
  ],
  runs: [
    { ask: 'GET /api/tours', out: '200 OK\n[{"id":1,"name":"Snake Island", ...},\n {"id":2,"name":"Big Lagoon", ...}]', gaps: [1, 2], bad: '404 Not Found. Is the address right?' },
    { ask: 'GET /api/tours?q=lagoon', out: '200 OK\n[{"id":2,"name":"Big Lagoon","price":1500}]', gaps: [1, 2, 3], bad: 'The whole list, or an error.' },
    { ask: 'GET /api/tours/99', out: '404 Not Found', gaps: [1, 4, 5], bad: '500, or an empty answer with 204.' },
  ],
  after: 'Front end and back end, both by you. There is a word for that on job ads. You may write it on yours now.',
};

export const jvPost: BlankJob = {
  kind: 'blank',
  ...road('java'),
  id: 'web-jv-post',
  title: 'No boat for minus two people, in Java',
  brief: 'Bookings come in as JSON. Somebody has already tried minus two people. Put the rules on the record, tell Spring to check them, and answer properly.',
  minutes: 12,
  level: 2,
  learn: 'web-jv-dto',
  lang: 'Java',
  file: 'BookingsController.java',
  code: 'record NewBooking(\n    @{{1}} @Size(max = 80) String name,\n    @{{2}}(1) @Max(10) int people\n) {}\n\n@RestController\n@RequestMapping("/api/bookings")\nclass BookingsController {\n    // constructor with BookingService bookings\n\n    @PostMapping\n    ResponseEntity<BookingDto> book(\n            @{{3}} @{{4}} NewBooking input) {\n        var b = bookings.place(input);\n        var uri = URI.create(\n            "/api/bookings/" + b.id());\n        return ResponseEntity\n            .{{5}}(uri).body(b);\n    }\n}',
  gaps: [
    { hint: 'Not empty, and not only spaces', options: [['NotBlank', 1, 'Also catches "   "'], ['NotNull', 0, 'An empty text is not null. It would get through'], ['Id', 0, 'That is for the database']] },
    { hint: 'At least', accept: ['Min'], why: 'And @Max is the other end' },
    { hint: 'Without this word nobody checks the rules', options: [['Valid', 1, 'Now they count'], ['Check', 0, 'That is not what it is called'], ['Service', 0, 'That belongs on a class']] },
    { hint: 'It comes from the JSON', options: [['RequestBody', 1, 'Spring turns the JSON into the record'], ['RequestParam', 0, 'Then it would have to stand in the address'], ['PathVariable', 0, 'The same']] },
    { hint: '201, and where the new thing can be found', options: [['created', 1, 'Status 201 and the header Location'], ['ok', 0, '200 does not say that something is new, and does not want an address'], ['accepted', 0, 'That is 202: I will do it later']] },
  ],
  runs: [
    { ask: 'POST /api/bookings\n{ "name": "Tess", "people": 4 }', out: '201 Created\nLocation: /api/bookings/17\n{"id":17,"name":"Tess","people":4}', gaps: [4, 5], bad: 'All fields are null, or another number than 201.' },
    { ask: 'POST /api/bookings\n{ "name": "Tess", "people": -2 }', out: '400 Bad Request\npeople: must be greater than or equal to 1', gaps: [2, 3, 4], bad: '201 Created. The boat has two people less than before it left.' },
    { ask: 'POST /api/bookings\n{ "name": "  ", "people": 4 }', out: '400 Bad Request\nname: must not be blank', gaps: [1, 3, 4], bad: '201 Created. For whom?' },
  ],
  after: 'Minus two is not possible any more. The captain says thank you. He had already taken two chairs off the boat.',
};

export const jvDi: BlankJob = {
  kind: 'blank',
  ...road('java'),
  id: 'web-jv-di',
  title: 'Nobody has this job, in Java',
  brief: '"Required a bean of type BookingService that could not be found." You know this message. Connect the parts, and put in the rule with the full boat.',
  minutes: 10,
  level: 2,
  learn: 'web-jv-di',
  lang: 'Java',
  file: 'BookingService.java',
  code: '@{{1}}\npublic class BookingService {\n    private {{2}} BookingRepository repo;\n\n    BookingService(BookingRepository repo) {\n        {{3}}.repo = repo;\n    }\n\n    @{{4}}\n    public BookingDto place(NewBooking input) {\n        int left = repo.placesLeft();\n        if (input.people() {{5}} left)\n            throw new BoatIsFull(left);\n        return toDto(repo.save(toEntity(input)));\n    }\n}',
  gaps: [
    { hint: 'So that Spring finds it: here are the rules', options: [['Service', 1, 'Spring creates one and hands it to whoever needs it'], ['Entity', 0, 'That is a row in a table'], ['Autowired', 0, 'That says "I need", not "I am"']] },
    { hint: 'It is set once in the constructor and never changes', options: [['final', 1, 'And the compiler makes sure of it'], ['static', 0, 'Then it would belong to the class, and Spring could not hand it in'], ['const', 0, 'That is JavaScript']] },
    { hint: 'The field of this object, not the parameter', accept: ['this'], why: 'Both are called repo. this tells them apart' },
    { hint: 'All or nothing', options: [['Transactional', 1, 'If something goes wrong in the middle, everything is taken back'], ['Override', 0, 'That says: this replaces a method'], ['GetMapping', 0, 'That is for the waiter']] },
    { hint: 'The boat is full if more people come than there are places', options: [['>', 1, 'More than what is left'], ['>=', 0, 'Then the last seat always stays empty'], ['<', 0, 'Then only big groups may come']] },
  ],
  runs: [
    { ask: './mvnw spring-boot:run', out: 'Started BoatApplication in 1.9 seconds', gaps: [1, 2, 3], bad: 'APPLICATION FAILED TO START' },
    { ask: 'POST /api/bookings, 4 people, 4 places left', out: '201 Created', gaps: [1, 4, 5], bad: '409, although there is room.' },
    { ask: 'POST /api/bookings, 5 people, 4 places left', out: '409 Conflict\n"Only 4 places left on this boat."', gaps: [1, 5], bad: '201 Created. Somebody has to swim.' },
  ],
  after: 'It starts. It is always a good moment when it starts. I still get up from my chair every time.',
};

export const jvJpa: BlankJob = {
  kind: 'blank',
  ...road('java'),
  id: 'web-jv-jpa',
  title: 'Into the database with JPA',
  brief: 'The bookings only live in memory now. After every restart the boat is empty, and the customers are not amused. An entity and a repository, please.',
  minutes: 14,
  level: 3,
  learn: 'web-jv-jpa',
  lang: 'Java',
  file: 'Booking.java',
  code: '@{{1}}\n@Table(name = "bookings")\npublic class Booking {\n    @{{2}}\n    @GeneratedValue(strategy = IDENTITY)\n    private Long id;\n\n    private String name;\n    private int people;\n    private LocalDate day;\n    // getters, setters\n}\n\npublic {{3}} BookingRepository\n        extends JpaRepository<Booking, {{4}}> {\n\n    List<Booking> {{5}}(LocalDate day);\n}',
  gaps: [
    { hint: 'A class that is a row in a table', options: [['Entity', 1, 'Now Hibernate knows it'], ['Service', 0, 'That is the cook'], ['Record', 0, 'A record cannot be changed, so JPA cannot use it']] },
    { hint: 'The primary key', accept: ['Id'], why: 'Exactly one per entity' },
    { hint: 'You only describe it. Spring writes the code', options: [['interface', 1, 'No class, no code, and still it works'], ['class', 0, 'Then you would have to write everything yourself'], ['record', 0, 'That is for data']] },
    { hint: 'The type of the key', options: [['Long', 1, 'With a capital L: the object, not the small long'], ['String', 0, 'The id is a number'], ['Booking', 0, 'That is what stands in front of it already']] },
    { hint: 'All bookings of one day, by the name of the method', options: [['findByDay', 1, 'Becomes WHERE day = ?'], ['getDayBookings', 0, 'Spring does not understand this name'], ['selectWhereDay', 0, 'Nearly SQL, but not Spring']] },
  ],
  runs: [
    { ask: 'GET /api/bookings?day=2026-05-02', out: '200 OK\n[{"id":17,"name":"Tess","people":4}]\n\nselect ... from bookings where day=?', gaps: [1, 2, 3, 5], bad: 'APPLICATION FAILED TO START. No property found, or: not a managed type.' },
    { ask: 'POST, restart the server, GET again', out: 'Tess is still there.', gaps: [1, 2, 3, 4], bad: 'It does not even start.' },
  ],
  after: 'Restarted four times, Tess is still there. Tess does not know what we are doing with her.',
};

export const jvBug: HuntJob = {
  kind: 'hunt',
  ...road('java'),
  id: 'web-jv-bug',
  title: 'What is wrong in this Java class?',
  brief: 'It compiles. It even works, most of the time. But the auditors have written me a letter. Four lines are dangerous. Find them before the letter becomes longer.',
  minutes: 9,
  level: 3,
  learn: 'web-jv-fault',
  ask: 'Four lines are dangerous. Tap them.',
  lines: ['@GetMapping("/search")', 'List<User> search(@RequestParam String name) {', '  var sql = "select * from users where name = \'" + name + "\'";', '  return jdbc.query(sql, userMapper);', '}', 'private static final String PASSWORD = "suman1961";', 'log.info("Search for {}", name);', 'if (role.equals("ADMIN")) return all();', 'if (user.getRole() == "ADMIN") deleteAll();', '@ExceptionHandler(BoatIsFull.class)', '@PreAuthorize("hasRole(\'ADMIN\')")'],
  wrong: [
    { at: 1, why: 'It gives back User, the whole row, with the password hash. Make a DTO.' },
    { at: 2, why: 'A text from outside is glued into SQL. With one quote you can read everything. Use a question mark as a parameter.' },
    { at: 5, why: 'A password in the code, so it is in Git. Into the environment or a vault, and change it.' },
    { at: 8, why: 'Two texts compared with ==. Sometimes true, sometimes not. And that decides about deleteAll().' },
  ],
  after: 'I have written back to the auditors. "All four are repaired." They have answered with a smiley. An auditor. With a smiley.',
};

export const jvAuth: BlankJob = {
  kind: 'blank',
  ...road('java'),
  id: 'web-jv-auth',
  title: 'This is not your booking, in Java',
  brief: 'You change the 17 in the address to 18 and see the booking of a stranger. Close that. Tours for everybody, bookings only with a login, own ones only, the admin corner only for admins.',
  minutes: 12,
  level: 3,
  learn: 'web-jv-auth',
  lang: 'Java',
  file: 'Security.java',
  code: '@Bean\nSecurityFilterChain doors(HttpSecurity http) {\n    return http\n        .authorizeHttpRequests(a -> a\n            .requestMatchers("/api/tours/**")\n                .{{1}}()\n            .requestMatchers("/api/admin/**")\n                .{{2}}("ADMIN")\n            .anyRequest().{{3}}())\n        .oauth2ResourceServer(\n            o -> o.jwt(withDefaults()))\n        .build();\n}\n\n// BookingService.java\nBooking mine(long id, String user) {\n    return repo.findById(id)\n        .filter(b -> b.getUserId()\n            .{{4}}(user))\n        .{{5}}(BookingNotFound::new);\n}',
  gaps: [
    { hint: 'Everybody may see the tours', options: [['permitAll', 1, 'Open door'], ['denyAll', 0, 'Then nobody sees them, not even we'], ['authenticated', 0, 'Then nobody can look before they have an account']] },
    { hint: 'Only with this role', options: [['hasRole', 1, 'Without the role: 403'], ['isUser', 0, 'There is no such thing'], ['permitAll', 0, 'The admin corner, open for all. A classic']] },
    { hint: 'Everything else: only with a login', accept: ['authenticated'], why: 'The safety net for what you forgot' },
    { hint: 'It belongs to this user. Compare two texts', options: [['equals', 1, 'Content, not object'], ['==', 0, 'The trap of Java, and it does not fit here anyway'], ['contains', 0, 'Then user 1 could also read what belongs to user 17']] },
    { hint: 'If nothing is left: throw this', options: [['orElseThrow', 1, 'The handler for all errors makes a 404 out of it'], ['orElse', 0, 'That wants a booking, not an exception'], ['get', 0, 'That throws something as well, but without a name. It ends as a 500']] },
  ],
  runs: [
    { ask: 'GET /api/tours, without a token', out: '200 OK', gaps: [1], bad: '401 Unauthorized. Nobody will ever book.' },
    { ask: 'GET /api/bookings/17, without a token', out: '401 Unauthorized', gaps: [3], bad: '200 OK. Come in, everybody!' },
    { ask: 'GET /api/bookings/18, as Tess, it is Ramon\'s', out: '404 Not Found', gaps: [3, 4, 5], bad: '200 OK\n{"id":18,"name":"Ramon", ...}' },
    { ask: 'GET /api/admin/bookings, as Tess', out: '403 Forbidden', gaps: [2], bad: 'The whole list.' },
  ],
  after: 'Four requests, four right answers. That is the test that I do on every project first. You would be amazed.',
};

export const jvTest: BlankJob = {
  kind: 'blank',
  ...road('java'),
  id: 'web-jv-test',
  title: 'The boat with the last seat, in Java',
  brief: 'Four places left, four people: that has to work. Five people: not. Write it down as a test, so that nobody ever breaks it again. Also not me.',
  minutes: 12,
  level: 3,
  learn: 'web-jv-test',
  lang: 'Java',
  file: 'BookingServiceTest.java',
  code: 'class BookingServiceTest {\n    BookingRepository repo =\n        {{1}}(BookingRepository.class);\n    BookingService service =\n        new BookingService({{2}});\n\n    @{{3}}\n    void theLastSeatsCanBeBooked() {\n        when(repo.placesLeft()).{{4}}(4);\n        when(repo.save(any()))\n            .thenAnswer(i -> i.getArgument(0));\n\n        var b = service.place(\n            new NewBooking("Tess", 4));\n\n        assertEquals(4, b.people());\n    }\n\n    @Test\n    void oneTooManyIsRefused() {\n        when(repo.placesLeft()).thenReturn(4);\n\n        assertThrows(BoatIsFull.class, () ->\n            service.place(\n                new NewBooking("Ramon", {{5}})));\n    }\n}',
  gaps: [
    { hint: 'An actor who plays the repository', options: [['mock', 1, 'From Mockito. He only says what you tell him'], ['new', 0, 'An interface cannot be built with new'], ['fake', 0, 'That is what he is, but it is not called that']] },
    { hint: 'Hand in the actor instead of the database', options: [['repo', 1, 'That is what the constructor is for'], ['null', 0, 'Then it crashes at the first question'], ['service', 0, 'The snake bites its own tail']] },
    { hint: 'This method is a test', accept: ['Test'], why: 'JUnit looks for it and runs it' },
    { hint: 'His line: "If somebody asks, say 4"', options: [['thenReturn', 1, 'when ... thenReturn. Read it aloud'], ['return', 0, 'That is a word of the language, not of Mockito'], ['is', 0, 'Too short, sadly']] },
    { hint: 'One more than there are places', options: [['5', 1, 'The border: 4 works, 5 does not'], ['4', 0, 'That works. So no exception comes, and the test is red'], ['500', 0, 'That would be refused as well, but it would not find a mistake with > and >=']] },
  ],
  runs: [{ ask: './mvnw test', out: 'Tests run: 2, Failures: 0, Errors: 0\nBUILD SUCCESS', gaps: [1, 2, 3, 4, 5], bad: 'BUILD FAILURE. Read the hint of the gap that is marked.' }],
  after: 'I have turned > into >= to see what happens. The test became red at once. I have never been so happy about red.',
};
