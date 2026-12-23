import { OPERATIVE, OPERATIVE_SRCSET } from './operativeAsset'

/**
 * The photographed operative plus three lighting layers, each masked to his exact silhouette:
 *  - glow  : blurred red halo, brightened when the cursor approaches (behind him)
 *  - rim   : red light spill from the laser grids (over him)
 *  - shade : darkens him to a silhouette at the very top of the descent (over him)
 * Layers sit on their own compositor layers, so animating their opacity never repaints the photo.
 * `refs` = { turn, look, img, glow, rim, shade } created by the parent.
 */
export default function OperativeFigure({ refs, onLoad, onError }) {
  return (
    <div ref={refs.turn} className="op-turn absolute inset-0">
      <div ref={refs.look} className="op-look absolute inset-0">
        <div ref={refs.glow} className="op-glow">
          <div className="op-mask" />
        </div>
        <img
          ref={refs.img}
          className="op-img absolute inset-0 h-full w-full select-none"
          src={OPERATIVE.src.hd}
          srcSet={OPERATIVE_SRCSET}
          sizes="(max-width: 767px) 80vw, 44vw"
          width={OPERATIVE.width}
          height={OPERATIVE.height}
          alt=""
          decoding="async"
          draggable={false}
          onLoad={onLoad}
          onError={onError}
        />
        <div ref={refs.rim} className="op-mask op-rim" />
        <div ref={refs.shade} className="op-mask op-shade" />
      </div>
    </div>
  )
}
