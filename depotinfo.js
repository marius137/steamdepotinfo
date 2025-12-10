import rl from "readline-sync";
import * as VDF from 'vdf-parser';
import {SteamCmd} from 'steamcmd-interface'

const steamCmd = await SteamCmd.init({username: 'anonymous'})

const appid = rl.question("Enter AppID: ")
const commands = [
    'app_info_print ' + appid,
]
let log = ""
for await(const line of steamCmd.run(commands)) {
    log += line
}

/*
 *
 *  Really ugly vibe-coded part to filter out the actual VDF from steamcmd output
 *
 */
function extractBetweenInclude(source, start, end) {
    const startIdx = source.indexOf(start);
    if (startIdx === -1) throw new Error('substring not found');

    const endIdx = source.indexOf(end, startIdx + start.length);
    if (endIdx === -1) throw new Error('substring not found');

    // Include the start marker, but exclude the end marker’s trailing part
    // by adding its length to the slice end index.
    return source.slice(startIdx, endIdx + end.length);
}

let extracted = extractBetweenInclude(log, '"' + appid + '"', '}quit');
extracted = extracted.replace("}quit", "}");
/*
 *
 * Eyesore ends here, extracted now contains the clean VDF from steamcmd
 *
 */


/*
 *
 * Interesting bit starts here
 *
 */

let appinfo = VDF.parse(extracted)[appid];

let totalsize = 0;

for (let depotID in appinfo.depots) {
    let depot = appinfo.depots[depotID];

    //only look at depots that have an oslist
    if (depot.hasOwnProperty('config')) {
        // oslist==="linux" is for linux-only depots, undefined for all platforms
        if (depot.config.oslist === "linux" || depot.config.oslist == undefined) {
            totalsize += depot.manifests.public.size
        }
    }
}

console.log("Total Size: " + totalsize + "Bytes");