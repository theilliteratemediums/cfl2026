const rx = require('rxjs');
const _ = require('lodash');
const { commands, schedule$ } = require('./rxjs');

const timer = rx.timer(0, 1000);

const dows = Object.freeze({
    "SUN": 0,
    "MON": 1,
    "TUE": 2,
    "WED": 3,
    "THU": 4,
    "FRI": 5,
    "SAT": 6
})

const schedule = [
    {
        dow: Object.values(dows),
        hour: 6,
        minute: 0,
        command: commands.UPDATEPLAYERS,
        active:false,
        notes: "false until I figure out how to update rosters on the server"
    },
    {
        dow: Object.values(dows),
        hour: 23,
        minute: 0,
        command: commands.STOPSCORING,
        active:true,
        notes: "stop scoring every day"
    },
    {
        dow: [dows.TUE],
        hour: 12,
        minute: 0,
        command: commands.COMPLETEWEEK,
        active:true,
        notes: "complete the week at noon on Tuesday"
    },
    {
        dow:[dows.THU,dows.SAT,dows.SUN],
        hour: 0,
        minute: 1,
        command: commands.MOVES,
        active:true,
        notes: "midnight moves. not active on Thanksgiving week"
    },
    {
        dow:[dows.THU],
        hour: 17,
        minute: 15,
        command: commands.MOVESANDLIVESCORING,
        active: true,
        notes: "false for Thanksgiving Week"
    },
    {
        dow:[dows.SAT,dows.SUN],
        hour: 0,
        minute: 1,
        command: commands.MOVES,
        active:false,
        notes: "midnight moves. Thanksgiving week"
    },
    {
        dow:[dows.THU],
        hour: 10,
        minute: 0,
        command: commands.MOVESANDLIVESCORING,
        active: false,
        notes: "for Thanksgiving Week"
    },
    {
        dow:[dows.WED],
        hour: 17,
        minute: 0,
        command: commands.MOVESANDLIVESCORING,
        active: false,
        notes: "for Thanksgiving Week"
    },
    {
        dow:[0],
        hour:10,
        minute:0,
        command: commands.MOVESANDLIVESCORING,
        active:true,
    },
    {
        dow:[0],
        hour:8,
        minute:0,
        command: commands.STOPSCORING,
        active:true,
    },
    {
        dow: [1],
        hour: 17,
        minute: 15,
        command: commands.LIVESCORING,
        active:true,
    },
]

function getAdjustedDate(date = false) {
    const now = (!!date) ? new Date(date) : new Date();
    const az = new Date(now.toLocaleString("en-US", {timeZone: "America/Los_Angeles"}));

    const diff = now.getTime() - az.getTime();

    return new Date(now.getTime() - diff);
}

timer
    .pipe(
        rx.map(x => {
            return (new Date).getMinutes();
        }),
        rx.distinctUntilChanged()
    )
    .subscribe(x => {
        const d = getAdjustedDate();
        const dow = d.getDay();
        const hour = d.getHours();
        const minute = d.getMinutes();
        console.log(`${hour}:${minute < 10 ? '0' : ''}${minute}`);
        const event = _.filter(schedule, x => {
            return (!!x.active && _.includes(x.dow, dow) && x.hour === hour && x.minute === minute);
        });
        // if (!!event.length && !!process.env.PORT) {
        if (!!event.length) {
            console.log('Event to fire: ', event[0].command);
            schedule$.next(event[0].command);
        }
    });

module.exports = {
    updateScoringTime(date = false) {
        let dow = -1;
        let hour = -1;
        let minute = -1;
        if (!!date) {
            const d = getAdjustedDate(date);
            dow = d.getDay();
            hour = d.getHours();
            minute = d.getMinutes();
        }
        if (!!dow) return;
        const ls = _.find(schedule, x => !!x.flex);
        ls.dow = [dow];
        ls.hour = hour;
        ls.minute = minute;
    
        console.log('scheduler updated', ls, schedule);
    }
}