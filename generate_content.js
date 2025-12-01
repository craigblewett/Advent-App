import fs from 'fs';
import path from 'path';

const outputDir = path.join(process.cwd(), 'public', 'days');

if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

const namesOfJesus = [
    "Immanuel", "Prince of Peace", "King of Kings", "Light of the World", "Bread of Life",
    "Good Shepherd", "The Way", "The Truth", "The Life", "Resurrection",
    "Alpha and Omega", "Lamb of God", "Lion of Judah", "Word made Flesh", "Savior",
    "Messiah", "Son of Man", "Son of God", "High Priest", "Cornerstone",
    "Morning Star", "Advocate", "Redeemer", "Jesus Christ"
];

for (let i = 1; i <= 24; i++) {
    const name = namesOfJesus[i - 1];
    const content = `TITLE:
Day ${i}: ${name}

VERSE:
"For to us a child is born, to us a son is given..." (Isaiah 9:6) - Placeholder verse for ${name}.

MEDITATION:
Take ${i} minute(s) to reflect on Jesus as ${name}.
What does it mean for Him to be ${name} in your life today?
Let this truth sink deep into your heart.

APPLICATION:
How can you live out the truth of Jesus as ${name} today?
Think of one specific action or attitude you can adopt.

PRAYER:
Lord Jesus, thank you for being my ${name}.
Help me to know you more deeply in this way.
Amen.
`;

    fs.writeFileSync(path.join(outputDir, `day${i}.txt`), content);
    console.log(`Created day${i}.txt`);
}
