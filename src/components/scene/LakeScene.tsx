/**
 * 頁首背景：湖、山丘與山腳下的小學校。
 * 純裝飾，顏色全部走 globals.css 的 --sky-* / --ridge-* 變數，跟著時段換天色。
 */
export function LakeScene() {
  return (
    <div className="scene" aria-hidden>
      <svg
        className="scene-land"
        viewBox="0 0 1600 420"
        preserveAspectRatio="xMaxYMax slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* 遠山 */}
        <path
          fill="var(--ridge-far)"
          d="M0 196C90 168 150 150 236 158c84 8 128 40 214 34 96-7 150-70 254-74 92-3 140 46 226 50 98 4 150-64 262-66 96-2 150 44 226 56 74 12 128-2 182-12V420H0Z"
        />
        {/* 中間的山 */}
        <path
          fill="var(--ridge-mid)"
          d="M0 236c70-26 150-44 236-34 104 12 160 40 262 32 88-7 142-34 232-34 104 0 168 42 268 40 92-2 138-48 232-52 98-4 160 26 232 34 52 6 96 0 138-8V420H0Z"
        />
        {/* 山腳下的小學校：校舍、鐘樓、旗杆 */}
        <g className="scene-school" transform="translate(1440 170)">
          <rect x="0" y="22" width="86" height="34" fill="var(--school-wall)" />
          <path d="M-4 22h94l-8-9H4Z" fill="var(--school-roof)" />
          <rect x="33" y="2" width="20" height="54" fill="var(--school-wall)" />
          <path d="M30 2h26L43-9Z" fill="var(--school-roof)" />
          <circle cx="43" cy="13" r="4.5" fill="var(--school-window)" />
          <g fill="var(--school-window)">
            <rect x="7" y="30" width="7" height="8" />
            <rect x="19" y="30" width="7" height="8" />
            <rect x="60" y="30" width="7" height="8" />
            <rect x="72" y="30" width="7" height="8" />
            <rect x="39" y="42" width="8" height="14" />
          </g>
          <path d="M104 56V8" stroke="var(--school-roof)" strokeWidth="2" />
          <path d="M104 9c7-4 11 3 18 0v11c-7 3-11-4-18 0Z" fill="hsl(var(--sun))" />
        </g>
        {/* 近處山坡 */}
        <path
          fill="var(--ridge-near)"
          d="M0 262c96-30 190-34 290-18 96 15 176 34 286 26 124-9 190-34 316-30 116 4 180 30 292 20 92-8 152-34 246-38 70-3 122 8 170 18V420H0Z"
        />
        {/* 樹 */}
        <g fill="var(--tree)">
          <path d="M70 252c-13 0-20-11-15-21-8-9-1-22 11-21 5-11 21-10 24 1 12 2 16 15 8 22 5 11-4 20-16 19Z" />
          <path d="M120 250c-9 0-14-8-11-15-5-7 0-16 8-15 4-8 15-7 17 1 9 1 11 11 6 16 3 7-3 14-12 13Z" />
          <path d="M1400 232c-10 0-15-9-12-17-6-7-1-17 9-16 4-9 16-8 19 1 9 1 12 12 6 17 4 9-3 16-13 15Z" />
          <path d="M1580 238c-13 0-20-11-15-21-8-9-1-22 11-21 5-11 21-10 24 1 12 2 16 15 8 22 5 11-4 20-16 19Z" />
        </g>
        {/* 湖面 */}
        <path
          fill="var(--lake)"
          d="M0 292c180-14 330 6 520 4 210-3 330-20 540-14 200 6 350 14 540-2V420H0Z"
        />
        <g stroke="var(--ripple)" strokeWidth="3" strokeLinecap="round">
          <path d="M40 322h90M160 338h46M1190 316h120M1346 332h64M1480 318h70M560 326h110M700 342h52M960 334h84" />
        </g>
      </svg>
    </div>
  );
}
