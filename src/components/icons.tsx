import type { SVGProps } from 'react';
import { cn } from '../lib/utils';
import {
  siBluesky,
  siDiscord,
  siFacebook,
  siInstagram,
  siLine,
  siMastodon,
  siMessenger,
  siPinterest,
  siReddit,
  siSnapchat,
  siTelegram,
  siThreads,
  siTiktok,
  siTumblr,
  siVk,
  siWhatsapp,
  siX,
} from 'simple-icons';

/* ------------------------------------------------------------------ */
/* Material Symbols — inlined SVG, weight 400, outlined + filled       */
/* ------------------------------------------------------------------ */
import search from '@material-symbols/svg-400/outlined/search.svg?raw';
import close from '@material-symbols/svg-400/outlined/close.svg?raw';
import share from '@material-symbols/svg-400/outlined/share.svg?raw';
import bookmark from '@material-symbols/svg-400/outlined/bookmark.svg?raw';
import favorite from '@material-symbols/svg-400/outlined/favorite.svg?raw';
import explore from '@material-symbols/svg-400/outlined/explore.svg?raw';
import local_library from '@material-symbols/svg-400/outlined/local_library.svg?raw';
import live_tv from '@material-symbols/svg-400/outlined/live_tv.svg?raw';
import workspace_premium from '@material-symbols/svg-400/outlined/workspace_premium.svg?raw';
import person from '@material-symbols/svg-400/outlined/person.svg?raw';
import home from '@material-symbols/svg-400/outlined/home.svg?raw';
import apps from '@material-symbols/svg-400/outlined/apps.svg?raw';
import arrow_forward from '@material-symbols/svg-400/outlined/arrow_forward.svg?raw';
import arrow_back from '@material-symbols/svg-400/outlined/arrow_back.svg?raw';
import arrow_outward from '@material-symbols/svg-400/outlined/arrow_outward.svg?raw';
import chevron_left from '@material-symbols/svg-400/outlined/chevron_left.svg?raw';
import chevron_right from '@material-symbols/svg-400/outlined/chevron_right.svg?raw';
import keyboard_arrow_down from '@material-symbols/svg-400/outlined/keyboard_arrow_down.svg?raw';
import arrow_drop_down from '@material-symbols/svg-400/outlined/arrow_drop_down.svg?raw';
import more_horiz from '@material-symbols/svg-400/outlined/more_horiz.svg?raw';
import more_vert from '@material-symbols/svg-400/outlined/more_vert.svg?raw';
import check from '@material-symbols/svg-400/outlined/check.svg?raw';
import check_circle from '@material-symbols/svg-400/outlined/check_circle.svg?raw';
import add from '@material-symbols/svg-400/outlined/add.svg?raw';
import remove from '@material-symbols/svg-400/outlined/remove.svg?raw';
import notifications from '@material-symbols/svg-400/outlined/notifications.svg?raw';
import dark_mode from '@material-symbols/svg-400/outlined/dark_mode.svg?raw';
import light_mode from '@material-symbols/svg-400/outlined/light_mode.svg?raw';
import desktop_windows from '@material-symbols/svg-400/outlined/desktop_windows.svg?raw';
import tablet_mac from '@material-symbols/svg-400/outlined/tablet_mac.svg?raw';
import tune from '@material-symbols/svg-400/outlined/tune.svg?raw';
import filter_list from '@material-symbols/svg-400/outlined/filter_list.svg?raw';
import swap_vert from '@material-symbols/svg-400/outlined/swap_vert.svg?raw';
import grid_view from '@material-symbols/svg-400/outlined/grid_view.svg?raw';
import view_agenda from '@material-symbols/svg-400/outlined/view_agenda.svg?raw';
import sort from '@material-symbols/svg-400/outlined/sort.svg?raw';
import menu from '@material-symbols/svg-400/outlined/menu.svg?raw';
import settings from '@material-symbols/svg-400/outlined/settings.svg?raw';
import logout from '@material-symbols/svg-400/outlined/logout.svg?raw';
import help from '@material-symbols/svg-400/outlined/help.svg?raw';
import info from '@material-symbols/svg-400/outlined/info.svg?raw';
import link from '@material-symbols/svg-400/outlined/link.svg?raw';
import content_copy from '@material-symbols/svg-400/outlined/content_copy.svg?raw';
import send from '@material-symbols/svg-400/outlined/send.svg?raw';
import mail from '@material-symbols/svg-400/outlined/mail.svg?raw';
import sms from '@material-symbols/svg-400/outlined/sms.svg?raw';
import open_in_new from '@material-symbols/svg-400/outlined/open_in_new.svg?raw';
import visibility from '@material-symbols/svg-400/outlined/visibility.svg?raw';
import play_arrow from '@material-symbols/svg-400/outlined/play_arrow.svg?raw';
import pause from '@material-symbols/svg-400/outlined/pause.svg?raw';
import volume_up from '@material-symbols/svg-400/outlined/volume_up.svg?raw';
import star from '@material-symbols/svg-400/outlined/star.svg?raw';
import schedule from '@material-symbols/svg-400/outlined/schedule.svg?raw';
import timer from '@material-symbols/svg-400/outlined/timer.svg?raw';
import calendar_month from '@material-symbols/svg-400/outlined/calendar_month.svg?raw';
import event from '@material-symbols/svg-400/outlined/event.svg?raw';
import location_on from '@material-symbols/svg-400/outlined/location_on.svg?raw';
import language from '@material-symbols/svg-400/outlined/language.svg?raw';
import signal_cellular_alt from '@material-symbols/svg-400/outlined/signal_cellular_alt.svg?raw';
import school from '@material-symbols/svg-400/outlined/school.svg?raw';
import military_tech from '@material-symbols/svg-400/outlined/military_tech.svg?raw';
import verified from '@material-symbols/svg-400/outlined/verified.svg?raw';
import trophy from '@material-symbols/svg-400/outlined/trophy.svg?raw';
import local_fire_department from '@material-symbols/svg-400/outlined/local_fire_department.svg?raw';
import bolt from '@material-symbols/svg-400/outlined/bolt.svg?raw';
import trending_up from '@material-symbols/svg-400/outlined/trending_up.svg?raw';
import arrow_upward from '@material-symbols/svg-400/outlined/arrow_upward.svg?raw';
import arrow_downward from '@material-symbols/svg-400/outlined/arrow_downward.svg?raw';
import group from '@material-symbols/svg-400/outlined/group.svg?raw';
import groups from '@material-symbols/svg-400/outlined/groups.svg?raw';
import person_add from '@material-symbols/svg-400/outlined/person_add.svg?raw';
import redeem from '@material-symbols/svg-400/outlined/redeem.svg?raw';
import payments from '@material-symbols/svg-400/outlined/payments.svg?raw';
import credit_card from '@material-symbols/svg-400/outlined/credit_card.svg?raw';
import lock from '@material-symbols/svg-400/outlined/lock.svg?raw';
import percent from '@material-symbols/svg-400/outlined/percent.svg?raw';
import attach_money from '@material-symbols/svg-400/outlined/attach_money.svg?raw';
import shopping_bag from '@material-symbols/svg-400/outlined/shopping_bag.svg?raw';
import download from '@material-symbols/svg-400/outlined/download.svg?raw';
import print from '@material-symbols/svg-400/outlined/print.svg?raw';
import image from '@material-symbols/svg-400/outlined/image.svg?raw';
import photo_camera from '@material-symbols/svg-400/outlined/photo_camera.svg?raw';
import videocam from '@material-symbols/svg-400/outlined/videocam.svg?raw';
import mic from '@material-symbols/svg-400/outlined/mic.svg?raw';
import headphones from '@material-symbols/svg-400/outlined/headphones.svg?raw';
import terminal from '@material-symbols/svg-400/outlined/terminal.svg?raw';
import code from '@material-symbols/svg-400/outlined/code.svg?raw';
import data_object from '@material-symbols/svg-400/outlined/data_object.svg?raw';
import palette from '@material-symbols/svg-400/outlined/palette.svg?raw';
import brush from '@material-symbols/svg-400/outlined/brush.svg?raw';
import draw from '@material-symbols/svg-400/outlined/draw.svg?raw';
import music_note from '@material-symbols/svg-400/outlined/music_note.svg?raw';
import translate from '@material-symbols/svg-400/outlined/translate.svg?raw';
import psychology from '@material-symbols/svg-400/outlined/psychology.svg?raw';
import fitness_center from '@material-symbols/svg-400/outlined/fitness_center.svg?raw';
import monitor_heart from '@material-symbols/svg-400/outlined/monitor_heart.svg?raw';
import paid from '@material-symbols/svg-400/outlined/paid.svg?raw';
import account_balance from '@material-symbols/svg-400/outlined/account_balance.svg?raw';
import savings from '@material-symbols/svg-400/outlined/savings.svg?raw';
import science from '@material-symbols/svg-400/outlined/science.svg?raw';
import biotech from '@material-symbols/svg-400/outlined/biotech.svg?raw';
import publicIcon from '@material-symbols/svg-400/outlined/public.svg?raw';
import flight from '@material-symbols/svg-400/outlined/flight.svg?raw';
import rocket_launch from '@material-symbols/svg-400/outlined/rocket_launch.svg?raw';
import handyman from '@material-symbols/svg-400/outlined/handyman.svg?raw';
import stars from '@material-symbols/svg-400/outlined/stars.svg?raw';
import diversity_3 from '@material-symbols/svg-400/outlined/diversity_3.svg?raw';
import menu_book from '@material-symbols/svg-400/outlined/menu_book.svg?raw';
import auto_stories from '@material-symbols/svg-400/outlined/auto_stories.svg?raw';
import smart_display from '@material-symbols/svg-400/outlined/smart_display.svg?raw';
import play_circle from '@material-symbols/svg-400/outlined/play_circle.svg?raw';
import sensors from '@material-symbols/svg-400/outlined/sensors.svg?raw';
import record_voice_over from '@material-symbols/svg-400/outlined/record_voice_over.svg?raw';
import lightbulb from '@material-symbols/svg-400/outlined/lightbulb.svg?raw';
import flag from '@material-symbols/svg-400/outlined/flag.svg?raw';
import target from '@material-symbols/svg-400/outlined/target.svg?raw';
import celebration from '@material-symbols/svg-400/outlined/celebration.svg?raw';
import handshake from '@material-symbols/svg-400/outlined/handshake.svg?raw';
import chat from '@material-symbols/svg-400/outlined/chat.svg?raw';
import forum from '@material-symbols/svg-400/outlined/forum.svg?raw';
import thumb_up from '@material-symbols/svg-400/outlined/thumb_up.svg?raw';
import repeat from '@material-symbols/svg-400/outlined/repeat.svg?raw';
import history from '@material-symbols/svg-400/outlined/history.svg?raw';
import update from '@material-symbols/svg-400/outlined/update.svg?raw';
import done_all from '@material-symbols/svg-400/outlined/done_all.svg?raw';
import task_alt from '@material-symbols/svg-400/outlined/task_alt.svg?raw';
import assignment from '@material-symbols/svg-400/outlined/assignment.svg?raw';
import quiz from '@material-symbols/svg-400/outlined/quiz.svg?raw';
import description from '@material-symbols/svg-400/outlined/description.svg?raw';
import article from '@material-symbols/svg-400/outlined/article.svg?raw';
import folder from '@material-symbols/svg-400/outlined/folder.svg?raw';
import cloud from '@material-symbols/svg-400/outlined/cloud.svg?raw';
import database from '@material-symbols/svg-400/outlined/database.svg?raw';
import analytics from '@material-symbols/svg-400/outlined/analytics.svg?raw';
import bar_chart from '@material-symbols/svg-400/outlined/bar_chart.svg?raw';
import pie_chart from '@material-symbols/svg-400/outlined/pie_chart.svg?raw';
import bubble_chart from '@material-symbols/svg-400/outlined/bubble_chart.svg?raw';
import hub from '@material-symbols/svg-400/outlined/hub.svg?raw';
import memory from '@material-symbols/svg-400/outlined/memory.svg?raw';
import devices from '@material-symbols/svg-400/outlined/devices.svg?raw';
import laptop_mac from '@material-symbols/svg-400/outlined/laptop_mac.svg?raw';
import keyboard from '@material-symbols/svg-400/outlined/keyboard.svg?raw';
import touch_app from '@material-symbols/svg-400/outlined/touch_app.svg?raw';
import drag_indicator from '@material-symbols/svg-400/outlined/drag_indicator.svg?raw';
import animation from '@material-symbols/svg-400/outlined/animation.svg?raw';
import speed from '@material-symbols/svg-400/outlined/speed.svg?raw';
import water_drop from '@material-symbols/svg-400/outlined/water_drop.svg?raw';
import wb_sunny from '@material-symbols/svg-400/outlined/wb_sunny.svg?raw';
import accessibility_new from '@material-symbols/svg-400/outlined/accessibility_new.svg?raw';
import hearing from '@material-symbols/svg-400/outlined/hearing.svg?raw';
import subtitles from '@material-symbols/svg-400/outlined/subtitles.svg?raw';
import closed_caption from '@material-symbols/svg-400/outlined/closed_caption.svg?raw';
import cast from '@material-symbols/svg-400/outlined/cast.svg?raw';
import co_present from '@material-symbols/svg-400/outlined/co_present.svg?raw';
import support_agent from '@material-symbols/svg-400/outlined/support_agent.svg?raw';
import supervisor_account from '@material-symbols/svg-400/outlined/supervisor_account.svg?raw';
import badge from '@material-symbols/svg-400/outlined/badge.svg?raw';
import id_card from '@material-symbols/svg-400/outlined/id_card.svg?raw';
import edit from '@material-symbols/svg-400/outlined/edit.svg?raw';
import deleteIcon from '@material-symbols/svg-400/outlined/delete.svg?raw';
import inbox from '@material-symbols/svg-400/outlined/inbox.svg?raw';
import sell from '@material-symbols/svg-400/outlined/sell.svg?raw';
import whatshot from '@material-symbols/svg-400/outlined/whatshot.svg?raw';
import kid_star from '@material-symbols/svg-400/outlined/kid_star.svg?raw';
import video_library from '@material-symbols/svg-400/outlined/video_library.svg?raw';
import auto_awesome_motion from '@material-symbols/svg-400/outlined/auto_awesome_motion.svg?raw';
import wifi from '@material-symbols/svg-400/outlined/wifi.svg?raw';
import battery_full from '@material-symbols/svg-400/outlined/battery_full.svg?raw';
import equalizer from '@material-symbols/svg-400/outlined/equalizer.svg?raw';
import graphic_eq from '@material-symbols/svg-400/outlined/graphic_eq.svg?raw';
import colorize from '@material-symbols/svg-400/outlined/colorize.svg?raw';
import format_paint from '@material-symbols/svg-400/outlined/format_paint.svg?raw';
import leaderboard from '@material-symbols/svg-400/outlined/leaderboard.svg?raw';
import stat_3 from '@material-symbols/svg-400/outlined/stat_3.svg?raw';
import new_label from '@material-symbols/svg-400/outlined/new_label.svg?raw';

import bookmarkFill from '@material-symbols/svg-400/outlined/bookmark-fill.svg?raw';
import favoriteFill from '@material-symbols/svg-400/outlined/favorite-fill.svg?raw';
import starFill from '@material-symbols/svg-400/outlined/star-fill.svg?raw';
import checkCircleFill from '@material-symbols/svg-400/outlined/check_circle-fill.svg?raw';
import playCircleFill from '@material-symbols/svg-400/outlined/play_circle-fill.svg?raw';
import notificationsFill from '@material-symbols/svg-400/outlined/notifications-fill.svg?raw';
import personFill from '@material-symbols/svg-400/outlined/person-fill.svg?raw';
import exploreFill from '@material-symbols/svg-400/outlined/explore-fill.svg?raw';
import localLibraryFill from '@material-symbols/svg-400/outlined/local_library-fill.svg?raw';
import liveTvFill from '@material-symbols/svg-400/outlined/live_tv-fill.svg?raw';
import workspacePremiumFill from '@material-symbols/svg-400/outlined/workspace_premium-fill.svg?raw';
import schoolFill from '@material-symbols/svg-400/outlined/school-fill.svg?raw';
import homeFill from '@material-symbols/svg-400/outlined/home-fill.svg?raw';
import shareFill from '@material-symbols/svg-400/outlined/share-fill.svg?raw';
import darkModeFill from '@material-symbols/svg-400/outlined/dark_mode-fill.svg?raw';
import lightModeFill from '@material-symbols/svg-400/outlined/light_mode-fill.svg?raw';
import sendFill from '@material-symbols/svg-400/outlined/send-fill.svg?raw';
import linkFill from '@material-symbols/svg-400/outlined/link-fill.svg?raw';
import verifiedFill from '@material-symbols/svg-400/outlined/verified-fill.svg?raw';

const OUTLINED = {
  search,
  close,
  share,
  bookmark,
  favorite,
  explore,
  local_library,
  live_tv,
  workspace_premium,
  person,
  home,
  apps,
  arrow_forward,
  arrow_back,
  arrow_outward,
  chevron_left,
  chevron_right,
  keyboard_arrow_down,
  arrow_drop_down,
  more_horiz,
  more_vert,
  check,
  check_circle,
  add,
  remove,
  notifications,
  dark_mode,
  light_mode,
  desktop_windows,
  tablet_mac,
  tune,
  filter_list,
  swap_vert,
  grid_view,
  view_agenda,
  sort,
  menu,
  settings,
  logout,
  help,
  info,
  link,
  content_copy,
  send,
  mail,
  sms,
  open_in_new,
  visibility,
  play_arrow,
  pause,
  volume_up,
  star,
  schedule,
  timer,
  calendar_month,
  event,
  location_on,
  language,
  signal_cellular_alt,
  school,
  military_tech,
  verified,
  trophy,
  local_fire_department,
  bolt,
  trending_up,
  arrow_upward,
  arrow_downward,
  group,
  groups,
  person_add,
  redeem,
  payments,
  credit_card,
  lock,
  percent,
  attach_money,
  shopping_bag,
  download,
  print,
  image,
  photo_camera,
  videocam,
  mic,
  headphones,
  terminal,
  code,
  data_object,
  palette,
  brush,
  draw,
  music_note,
  translate,
  psychology,
  fitness_center,
  monitor_heart,
  paid,
  account_balance,
  savings,
  science,
  biotech,
  public: publicIcon,
  flight,
  rocket_launch,
  handyman,
  stars,
  diversity_3,
  menu_book,
  auto_stories,
  smart_display,
  play_circle,
  sensors,
  record_voice_over,
  lightbulb,
  flag,
  target,
  celebration,
  handshake,
  chat,
  forum,
  thumb_up,
  repeat,
  history,
  update,
  done_all,
  task_alt,
  assignment,
  quiz,
  description,
  article,
  folder,
  cloud,
  database,
  analytics,
  bar_chart,
  pie_chart,
  bubble_chart,
  hub,
  memory,
  devices,
  laptop_mac,
  keyboard,
  touch_app,
  drag_indicator,
  animation,
  speed,
  water_drop,
  wb_sunny,
  accessibility_new,
  hearing,
  subtitles,
  closed_caption,
  cast,
  co_present,
  support_agent,
  supervisor_account,
  badge,
  id_card,
  edit,
  delete: deleteIcon,
  inbox,
  sell,
  whatshot,
  kid_star,
  video_library,
  auto_awesome_motion,
  wifi,
  battery_full,
  equalizer,
  graphic_eq,
  colorize,
  format_paint,
  leaderboard,
  stat_3,
  new_label,
} as const;

const FILLED: Record<string, string> = {
  bookmark: bookmarkFill,
  favorite: favoriteFill,
  star: starFill,
  check_circle: checkCircleFill,
  play_circle: playCircleFill,
  notifications: notificationsFill,
  person: personFill,
  explore: exploreFill,
  local_library: localLibraryFill,
  live_tv: liveTvFill,
  workspace_premium: workspacePremiumFill,
  school: schoolFill,
  home: homeFill,
  share: shareFill,
  dark_mode: darkModeFill,
  light_mode: lightModeFill,
  send: sendFill,
  link: linkFill,
  verified: verifiedFill,
};

export type IconName = keyof typeof OUTLINED | 'phone';

const innerCache = new Map<string, string>();
function innerOf(key: string, raw: string): string {
  let v = innerCache.get(key);
  if (v === undefined) {
    v = raw.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    innerCache.set(key, v);
  }
  return v;
}

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName;
  filled?: boolean;
}

/** Material Symbol rendered as inline SVG that inherits `currentColor`. */
export function Icon({ name, filled, className, ...rest }: IconProps) {
  const cls = cn('inline-block h-[1.2em] w-[1.2em] shrink-0', className);

  if (name === 'phone') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden="true" focusable="false" {...rest}>
        <path d="M7.5 2h9A2.5 2.5 0 0 1 19 4.5v15a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 19.5v-15A2.5 2.5 0 0 1 7.5 2Zm0 2a.5.5 0 0 0-.5.5v15c0 .28.22.5.5.5h9a.5.5 0 0 0 .5-.5v-15a.5.5 0 0 0-.5-.5h-9Zm3 14.25h3a.75.75 0 0 1 0 1.5h-3a.75.75 0 0 1 0-1.5Z" />
      </svg>
    );
  }

  const useFill = filled && FILLED[name];
  const key = useFill ? `${name}-fill` : name;
  const raw = useFill ? FILLED[name] : OUTLINED[name];
  return (
    <svg
      viewBox="0 -960 960 960"
      fill="currentColor"
      className={cls}
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: innerOf(key, raw) }}
      {...rest}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Social brand glyphs                                                  */
/* ------------------------------------------------------------------ */
const BRAND_PATHS: Record<string, string> = {
  whatsapp: siWhatsapp.path,
  facebook: siFacebook.path,
  x: siX.path,
  telegram: siTelegram.path,
  instagram: siInstagram.path,
  threads: siThreads.path,
  messenger: siMessenger.path,
  reddit: siReddit.path,
  pinterest: siPinterest.path,
  snapchat: siSnapchat.path,
  tiktok: siTiktok.path,
  discord: siDiscord.path,
  line: siLine.path,
  vk: siVk.path,
  bluesky: siBluesky.path,
  mastodon: siMastodon.path,
  tumblr: siTumblr.path,
};

/** LinkedIn was removed from simple-icons, so the glyph is drawn here. */
const LINKEDIN_PATH =
  'M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm3.25 3.5a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2ZM5.85 9.4h2.8V17h-2.8V9.4ZM11 9.4h2.7v1.05c.5-.75 1.35-1.25 2.5-1.25 2 0 3.3 1.3 3.3 3.6V17h-2.8v-3.8c0-1.05-.55-1.7-1.45-1.7-.9 0-1.45.65-1.45 1.7V17H11V9.4Z';

export type BrandId =
  | 'whatsapp'
  | 'facebook'
  | 'x'
  | 'linkedin'
  | 'telegram'
  | 'instagram'
  | 'threads'
  | 'messenger'
  | 'reddit'
  | 'pinterest'
  | 'snapchat'
  | 'tiktok'
  | 'discord'
  | 'line'
  | 'vk'
  | 'bluesky'
  | 'mastodon'
  | 'tumblr';

export function BrandGlyph({ id, className }: { id: BrandId; className?: string }) {
  const cls = cn('inline-block h-[1.2em] w-[1.2em] shrink-0', className);
  if (id === 'linkedin') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden="true" focusable="false">
        <path fillRule="evenodd" clipRule="evenodd" d={LINKEDIN_PATH} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={cls} aria-hidden="true" focusable="false">
      <path d={BRAND_PATHS[id]} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Brand mark + hand-drawn UI glyphs                                   */
/* ------------------------------------------------------------------ */
/** Ring segments of the GS mark (clockwise from 12 o'clock). */
const RING_SEGMENTS: { d: string; color: string }[] = [
  { d: 'M50 8.5A41.5 41.5 0 0 1 88.5 34.4', color: '#1eb8ff' },
  { d: 'M88.5 34.4A41.5 41.5 0 0 1 73.8 84', color: '#12cc86' },
  { d: 'M73.8 84A41.5 41.5 0 0 1 26.2 84', color: '#a259ff' },
  { d: 'M26.2 84A41.5 41.5 0 0 1 11.5 34.4', color: '#f4511e' },
  { d: 'M11.5 34.4A41.5 41.5 0 0 1 50 8.5', color: '#ff6f61' },
];

/** GS Academy brand mark: five-colour ring around the geometric "GS" monogram. */
export function Logo({ className, animated = false }: { className?: string; animated?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className={cn('size-9 shrink-0', className)} aria-hidden="true" focusable="false">
      <circle cx="50" cy="50" r="46" fill="#fff" />
      <g
        fill="none"
        strokeWidth="9"
        style={animated ? { transformOrigin: '50px 50px', animation: 'spin-slow 14s linear infinite' } : undefined}
      >
        {RING_SEGMENTS.map((s) => (
          <path key={s.color} d={s.d} stroke={s.color} />
        ))}
      </g>
      <path
        fill="#0b0c10"
        d="M48.6 26H38.4C31.5 26 26 31.5 26 38.4v23.2C26 68.5 31.5 74 38.4 74h10.2V47.2h-9.4v7.6h3.2V67h-3.7c-3 0-5.3-2.4-5.3-5.3V38.3c0-3 2.4-5.3 5.3-5.3h10z"
      />
      <path
        fill="#0b0c10"
        d="M51.4 26h10.2C68.5 26 74 31.5 74 38.4V42h-7v-3.7c0-3-2.4-5.3-5.3-5.3h-3.3v12.6L74 52.3v9.3C74 68.5 68.5 74 61.6 74H51.4v-7h10.3c3 0 5.3-2.4 5.3-5.3v-4.6l-15.6-6.7z"
      />
    </svg>
  );
}

/** Animated success check (stroke draws itself) */
export function DrawCheck({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('size-6', className)} aria-hidden="true">
      <MotionPath d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function MotionPath({ d }: { d: string }) {
  return (
    <path
      d={d}
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ strokeDasharray: 24, strokeDashoffset: 24, animation: 'draw-check .5s .1s ease-out forwards' }}
    />
  );
}
