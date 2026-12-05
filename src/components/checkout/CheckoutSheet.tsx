import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { PayPalButtons, PayPalScriptProvider, usePayPalScriptReducer } from '@paypal/react-paypal-js';
import { useApp } from '../../state/store';
import type { Course, Order } from '../../types';
import { COURSE_BY_ID } from '../../data/courses';
import { TYPE_MAP } from '../../data/courseTypes';
import { formatPrice } from '../../lib/utils';
import { DrawCheck, Icon } from '../icons';
import { Button, IconButton, Sheet, Skeleton, TypeBadge } from '../ui';
import { CourseThumb } from '../course/CourseCover';

/** Sandbox by default. Set VITE_PAYPAL_CLIENT_ID in `.env` for your own sandbox / live app. */
const PAYPAL_CLIENT_ID: string = import.meta.env.VITE_PAYPAL_CLIENT_ID || 'test';
const COUPONS: Record<string, number> = { GS10: 0.1, WELCOME20: 0.2 };

function PayPalArea({
  course,
  total,
  onPaid,
}: {
  course: Course;
  total: number;
  onPaid: (method: Order['method'], payer?: string) => void;
}) {
  const [{ isPending, isRejected }] = usePayPalScriptReducer();
  const { toast } = useApp();

  if (isRejected) {
    return (
      <div className="rounded-2xl bg-danger-soft p-3 text-xs text-danger">
        PayPal couldn’t load (offline or blocked). You can still finish with the demo payment below.
      </div>
    );
  }
  return (
    <div className="relative min-h-[104px]">
      {isPending && (
        <div className="absolute inset-0 space-y-2">
          <Skeleton className="h-11 rounded-full" />
          <Skeleton className="h-11 rounded-full" />
        </div>
      )}
      <PayPalButtons
        style={{ layout: 'vertical', shape: 'pill', label: 'pay', height: 44 }}
        forceReRender={[total, course.id]}
        createOrder={(_data, actions) =>
          actions.order.create({
            intent: 'CAPTURE',
            purchase_units: [
              {
                description: course.title.slice(0, 120),
                custom_id: course.id,
                amount: { currency_code: 'USD', value: total.toFixed(2) },
              },
            ],
          })
        }
        onApprove={async (_data, actions) => {
          const details = await actions.order?.capture();
          onPaid('paypal', details?.payer?.email_address);
        }}
        onError={() => toast('Payment failed', { detail: 'Please try again or use another method', icon: 'info' })}
        onCancel={() => toast('Payment cancelled', { icon: 'close' })}
      />
    </div>
  );
}

function CheckoutContent({ course }: { course: Course }) {
  const { closeCheckout, completePurchase, account, setAuthOpen, openCourse, openShare } = useApp();
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState<string | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const discount = applied ? Math.round(course.price * COUPONS[applied] * 100) / 100 : 0;
  const total = Math.max(0, course.price - discount);
  const type = TYPE_MAP[course.type];
  const options = useMemo(
    () => ({ clientId: PAYPAL_CLIENT_ID, currency: 'USD', intent: 'capture', components: 'buttons' }),
    [],
  );

  const paid = (method: Order['method'], payer?: string) => {
    setOrder(completePurchase(course.id, method, total, payer ?? account?.email));
  };

  if (order) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center p-6 text-center">
        <div className="grid size-16 place-items-center rounded-full bg-success-soft text-success">
          <DrawCheck className="size-8" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold">Payment complete</h2>
        <p className="mt-1 text-sm text-ink-3">
          {formatPrice(order.amount)} · {order.method === 'paypal' ? 'PayPal' : 'Demo payment'} · Order {order.id}
        </p>
        <p className="mt-3 max-w-xs text-sm text-ink-2">You now have full access to “{course.title}”. A receipt is on its way.</p>
        <div className="mt-5 flex w-full flex-col gap-2 @phablet:flex-row">
          <Button
            className="w-full @phablet:flex-1"
            icon="play_arrow"
            onClick={() => {
              closeCheckout();
              openCourse(course.id);
            }}
          >
            Start learning
          </Button>
          <Button
            variant="soft"
            className="w-full @phablet:flex-1"
            icon="share"
            onClick={() => {
              closeCheckout();
              openShare({ kind: 'course', id: course.id });
            }}
          >
            Tell a friend
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <>
      <div className="flex shrink-0 items-center justify-between px-4 pt-1 pb-2">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold">
          <Icon name="lock" className="size-5 text-success" />
          Secure checkout
        </h2>
        <IconButton icon="close" label="Close" variant="ghost" size="sm" onClick={closeCheckout} />
      </div>
      <div className="scroll-pane min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-4">
        <div className="flex items-center gap-3 rounded-2xl bg-subtle/70 p-2.5">
          <CourseThumb course={course} className="h-14 w-22 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1">
            <p className="line-clamp-1 font-display text-sm font-bold">{course.title}</p>
            <p className="truncate text-xs text-ink-3">{course.instructor.name}</p>
            <div className="mt-1">
              <TypeBadge type={type} size="xs" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl p-3.5 ring-1 ring-line">
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-3">Price</dt>
              <dd className="font-semibold">{formatPrice(course.price)}</dd>
            </div>
            {applied && (
              <div className="flex justify-between text-success">
                <dt>Coupon {applied}</dt>
                <dd className="font-semibold">−${discount.toFixed(2)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-2 text-base">
              <dt className="font-bold">Total</dt>
              <dd className="font-display font-extrabold">${total.toFixed(2)}</dd>
            </div>
          </dl>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const c = code.trim().toUpperCase();
              setApplied(COUPONS[c] ? c : null);
            }}
          >
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Coupon code (try GS10)"
              className="h-9 min-w-0 flex-1 rounded-xl bg-subtle px-3 text-sm outline-none focus:ring-2 focus:ring-accent/40"
            />
            <Button type="submit" size="sm" variant="soft">
              Apply
            </Button>
          </form>
        </div>

        <div className="flex items-center gap-2 text-xs text-ink-3">
          <Icon name="person" className="size-4" />
          {account ? (
            <span>
              Purchasing as <span className="font-semibold text-ink">{account.email || account.name}</span>
            </span>
          ) : (
            <span>
              Checking out as guest ·{' '}
              <button type="button" onClick={() => setAuthOpen(true)} className="font-semibold text-accent hover:underline">
                Sign in to save purchases
              </button>
            </span>
          )}
        </div>

        <PayPalScriptProvider options={options}>
          <PayPalArea course={course} total={total} onPaid={paid} />
        </PayPalScriptProvider>

        <div className="flex items-center gap-3 text-[11px] text-ink-3">
          <span className="h-px flex-1 bg-line" />
          or
          <span className="h-px flex-1 bg-line" />
        </div>
        <Button block variant="outline" icon="credit_card" onClick={() => paid('demo')}>
          Simulate payment (demo)
        </Button>
        <p className="text-center text-[11px] leading-relaxed text-ink-3">
          PayPal runs in sandbox mode{PAYPAL_CLIENT_ID === 'test' ? ' with the public test client' : ''}. 30-day money-back
          guarantee.
        </p>
      </div>
    </>
  );
}

export function CheckoutSheet() {
  const { checkoutCourseId, closeCheckout } = useApp();
  const course = checkoutCourseId ? COURSE_BY_ID[checkoutCourseId] : null;
  return (
    <Sheet open={!!course} onClose={closeCheckout} variant="modal" label="Checkout" className="w-[min(480px,100%)]">
      {course && <CheckoutContent key={course.id} course={course} />}
    </Sheet>
  );
}
