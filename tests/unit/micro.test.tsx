import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockMedia } from '../helpers/match-media'

// ─── Components ───────────────────────────────────────────────────────────────
import { TickCheckbox } from '@/components/ui/tick-checkbox'
import { DayNightSwitch } from '@/components/ui/day-night-switch'
import { StarRating } from '@/components/ui/star-rating'
import { ToastProvider, useToast } from '@/components/ui/toast-stack'
import { SpringTooltip } from '@/components/ui/spring-tooltip'
import { SmoothAccordion, SmoothAccordionItem } from '@/components/ui/smooth-accordion'
import { HamburgerIcon } from '@/components/ui/hamburger-icon'
import { DragList } from '@/components/ui/drag-list'
import { SwipeRow } from '@/components/ui/swipe-row'
import { UploadZone } from '@/components/ui/upload-zone'
import { SkeletonLine, SkeletonSwap } from '@/components/ui/skeleton-swap'
import { ProgressSteps } from '@/components/ui/progress-steps'
import { ConfettiTick } from '@/components/ui/confetti-tick'
import { FloatLabelInput } from '@/components/ui/float-label-input'
import { OtpInput } from '@/components/ui/otp-input'
import { PasswordMeter } from '@/components/ui/password-meter'
import { TagInput } from '@/components/ui/tag-input'
import { NumberStepper } from '@/components/ui/number-stepper'
import { SegmentedControl } from '@/components/ui/segmented-control'
import { ExpandingTextarea } from '@/components/ui/expanding-textarea'

beforeEach(() => mockMedia({}))
afterEach(() => document.body.replaceChildren())

// ─── TickCheckbox ─────────────────────────────────────────────────────────────
describe('TickCheckbox', () => {
  test('renders a checkbox with accessible label', () => {
    render(<TickCheckbox label="Accept terms" />)
    expect(screen.getByRole('checkbox', { name: /accept terms/i })).toBeInTheDocument()
  })

  test('calls onChange when clicked', async () => {
    const onChange = vi.fn()
    render(<TickCheckbox label="Check me" onChange={onChange} />)
    await userEvent.click(screen.getByRole('checkbox'))
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  test('indeterminate state is applied', () => {
    render(<TickCheckbox label="Mixed" indeterminate />)
    const cb = screen.getByRole('checkbox')
    expect(cb).toHaveAttribute('data-indeterminate', 'true')
  })
})

// ─── DayNightSwitch ───────────────────────────────────────────────────────────
describe('DayNightSwitch', () => {
  test('renders with role switch', () => {
    render(<DayNightSwitch aria-label="Toggle theme" />)
    expect(screen.getByRole('switch')).toBeInTheDocument()
  })

  test('calls onChange with new checked value', async () => {
    const onChange = vi.fn()
    render(<DayNightSwitch aria-label="Theme" onChange={onChange} />)
    await userEvent.click(screen.getByRole('switch'))
    expect(onChange).toHaveBeenCalled()
  })
})

// ─── StarRating ───────────────────────────────────────────────────────────────
describe('StarRating', () => {
  test('renders a radiogroup', () => {
    render(<StarRating aria-label="Rating" />)
    expect(screen.getByRole('radiogroup')).toBeInTheDocument()
  })

  test('calls onChange when a star is selected', () => {
    const onChange = vi.fn()
    render(<StarRating aria-label="Rating" onChange={onChange} />)
    const radios = screen.getAllByRole('radio')
    fireEvent.click(radios[2])
    expect(onChange).toHaveBeenCalledWith(3)
  })

  test('with halves, both halves of a star can be chosen', () => {
    const onChange = vi.fn()
    render(<StarRating halves onChange={onChange} />)
    fireEvent.click(screen.getByRole('radio', { name: '2.5 stars' }))
    fireEvent.click(screen.getByRole('radio', { name: '3 stars' }))
    expect(onChange.mock.calls).toEqual([[2.5], [3]])
  })

  test('read only, it is a picture with its score as the name', () => {
    render(<StarRating readOnly value={3.5} label="Rating" />)
    expect(screen.getByRole('img', { name: 'Rating: 3.5 of 5' })).toBeInTheDocument()
    expect(screen.queryByRole('radio')).toBeNull()
  })
})

// ─── ToastStack ───────────────────────────────────────────────────────────────
function ToastTrigger() {
  const toast = useToast()
  return <button onClick={() => toast.add({ title: 'Saved', description: 'Your changes were saved.' })}>Add toast</button>
}

describe('ToastStack', () => {
  test('shows a toast when added via useToast', async () => {
    render(<ToastProvider><ToastTrigger /></ToastProvider>)
    await userEvent.click(screen.getByRole('button', { name: /add toast/i }))
    expect(await screen.findByText('Saved')).toBeInTheDocument()
  })
})

// ─── SpringTooltip ────────────────────────────────────────────────────────────
describe('SpringTooltip', () => {
  test('shows tooltip content on focus', async () => {
    render(<SpringTooltip content="Helpful tip"><button>Hover me</button></SpringTooltip>)
    const btn = screen.getByRole('button', { name: /hover me/i })
    fireEvent.focus(btn)
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Helpful tip')
  })
})

// ─── SmoothAccordion ──────────────────────────────────────────────────────────
describe('SmoothAccordion', () => {
  test('renders items and toggles content', async () => {
    render(
      <SmoothAccordion>
        <SmoothAccordionItem value="q1" title="Question">Answer text</SmoothAccordionItem>
      </SmoothAccordion>,
    )
    expect(screen.getByRole('button', { name: /question/i })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /question/i }))
    expect(screen.getByText('Answer text')).toBeInTheDocument()
  })
})

// ─── HamburgerIcon ────────────────────────────────────────────────────────────
describe('HamburgerIcon', () => {
  test('renders a button with accessible label', () => {
    render(<HamburgerIcon aria-label="Open menu" open={false} />)
    expect(screen.getByRole('button', { name: /open menu/i })).toBeInTheDocument()
  })

  test('calls onToggle when clicked', async () => {
    const onToggle = vi.fn()
    render(<HamburgerIcon aria-label="Open menu" open={false} onToggle={onToggle} />)
    await userEvent.click(screen.getByRole('button'))
    expect(onToggle).toHaveBeenCalledTimes(1)
  })
})

// ─── DragList ─────────────────────────────────────────────────────────────────
describe('DragList', () => {
  const items = ['Alpha', 'Beta', 'Gamma'].map((content) => ({ id: content, content }))
  const order = () => screen.getAllByRole('listitem').map((row) => row.textContent)

  test('the keyboard picks up, moves and puts down', async () => {
    const onChange = vi.fn()
    render(<DragList items={items} onChange={onChange} />)
    screen.getByRole('button', { name: 'Move Alpha' }).focus()
    await userEvent.keyboard(' {ArrowDown}{ArrowDown}')
    expect(order()).toEqual(['Beta', 'Gamma', 'Alpha'])
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('status')).toHaveTextContent('Position 3 of 3')
    await userEvent.keyboard(' ')
    expect(onChange).toHaveBeenCalledExactlyOnceWith([items[1], items[2], items[0]])
  })

  test('Escape puts it back', async () => {
    const onChange = vi.fn()
    render(<DragList items={items} onChange={onChange} />)
    screen.getByRole('button', { name: 'Move Gamma' }).focus()
    await userEvent.keyboard(' {ArrowUp}{Escape}')
    expect(order()).toEqual(['Alpha', 'Beta', 'Gamma'])
    expect(onChange).not.toHaveBeenCalled()
  })

  test('a finger drags by the handle only', () => {
    render(<DragList items={items} />)
    const row = screen.getAllByRole('listitem')[0]
    row.setPointerCapture = vi.fn()
    fireEvent.pointerDown(screen.getByText('Alpha'), { pointerType: 'touch', button: 0 })
    expect(row).not.toHaveAttribute('data-dragging')
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Move Alpha' }), { pointerType: 'touch', button: 0 })
    expect(row).toHaveAttribute('data-dragging')
  })
})

// ─── SwipeRow ─────────────────────────────────────────────────────────────────
describe('SwipeRow', () => {
  test('renders children and action buttons', () => {
    const onAction = vi.fn()
    render(
      <SwipeRow actions={[{ label: 'Delete', background: 'red', color: '#fff', onClick: onAction }]}>
        <span>Row content</span>
      </SwipeRow>,
    )
    expect(screen.getByText('Row content')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument()
  })

  test('calls action onClick', async () => {
    const onAction = vi.fn()
    render(
      <SwipeRow actions={[{ label: 'Archive', background: 'blue', color: '#fff', onClick: onAction }]}>
        Content
      </SwipeRow>,
    )
    await userEvent.click(screen.getByRole('button', { name: /archive/i }))
    expect(onAction).toHaveBeenCalled()
  })
})

// ─── UploadZone ───────────────────────────────────────────────────────────────
describe('UploadZone', () => {
  test('hands over files with ids that move their own bars, and turns away what is too large', async () => {
    const onFiles = vi.fn()
    const { container } = render(<UploadZone onFiles={onFiles} maxSize={10} />)
    const input = container.querySelector('input')!
    await userEvent.upload(input, [new File(['small'], 'a.txt'), new File(['far too large a file'], 'b.txt')])
    const [files, setProgress] = onFiles.mock.calls[0]
    expect(files.map(({ file }: { file: File }) => file.name)).toEqual(['a.txt'])
    expect(screen.getByText('Over 10 B')).toBeInTheDocument()
    act(() => setProgress(files[0].id, 40))
    expect(screen.getByRole('progressbar', { name: 'a.txt progress' })).toHaveAttribute('aria-valuenow', '40')
  })
})

// ─── SkeletonSwap ─────────────────────────────────────────────────────────────
describe('SkeletonSwap', () => {
  test('shows skeleton when not ready', () => {
    render(<SkeletonSwap ready={false} skeleton={<span>Loading…</span>}><span>Content</span></SkeletonSwap>)
    expect(screen.getByText('Loading…')).toBeInTheDocument()
  })

  test('shows content when ready', () => {
    render(<SkeletonSwap ready skeleton={<span>Loading…</span>}><span>Content</span></SkeletonSwap>)
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  test('SkeletonLine renders an aria-hidden bar', () => {
    const { container } = render(<SkeletonLine />)
    const bar = container.querySelector('[aria-hidden="true"]')
    expect(bar).toBeTruthy()
  })
})

// ─── ProgressSteps ────────────────────────────────────────────────────────────
describe('ProgressSteps', () => {
  const steps = [{ label: 'Cart' }, { label: 'Shipping' }, { label: 'Review' }]

  test('renders a nav with correct number of steps', () => {
    render(<ProgressSteps steps={steps} current={0} />)
    expect(screen.getByRole('navigation')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })

  test('marks current step with aria-current="step"', () => {
    render(<ProgressSteps steps={steps} current={1} />)
    const items = screen.getAllByRole('listitem')
    expect(items[1]).toHaveAttribute('aria-current', 'step')
    expect(items[0]).not.toHaveAttribute('aria-current')
  })
})

// ─── ConfettiTick ─────────────────────────────────────────────────────────────
describe('ConfettiTick', () => {
  test('renders without crashing', () => {
    const { container } = render(<ConfettiTick />)
    expect(container.querySelector('[data-slot="confetti-tick"]')).toBeTruthy()
  })

  test('renders in success state', () => {
    const { container } = render(<ConfettiTick success size={48} />)
    expect(container.querySelector('[data-slot="confetti-tick"]')).toBeTruthy()
  })
})

// ─── FloatLabelInput ──────────────────────────────────────────────────────────
describe('FloatLabelInput', () => {
  test('renders a labelled input', () => {
    render(<FloatLabelInput label="Email" type="email" />)
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
  })

  test('shows error message with role alert', () => {
    render(<FloatLabelInput label="Email" error="Invalid email" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid email')
  })
})

// ─── OtpInput ─────────────────────────────────────────────────────────────────
describe('OtpInput', () => {
  test('renders correct number of inputs', () => {
    render(<OtpInput length={6} value="" onChange={() => {}} />)
    expect(screen.getAllByRole('textbox')).toHaveLength(6)
  })

  test('calls onComplete when all digits filled', async () => {
    const onComplete = vi.fn()
    const { rerender } = render(<OtpInput length={4} value="" onChange={() => {}} onComplete={onComplete} />)
    rerender(<OtpInput length={4} value="1234" onChange={() => {}} onComplete={onComplete} />)
    // onComplete is called in handleInput when pasted
    const inputs = screen.getAllByRole('textbox')
    fireEvent.change(inputs[0], { target: { value: '1234' } })
    expect(onComplete).toHaveBeenCalledWith('1234')
  })
})

// ─── PasswordMeter ────────────────────────────────────────────────────────────
describe('PasswordMeter', () => {
  test('renders a meter element', () => {
    render(<PasswordMeter value="hello" />)
    expect(screen.getByRole('meter')).toBeInTheDocument()
  })

  test('shows "Strong" label for a complex password', () => {
    render(<PasswordMeter value="Tr0ub4dor&3" />)
    expect(screen.getByText('Strong')).toBeInTheDocument()
  })

  test('shows "Weak" label for a short simple password', () => {
    render(<PasswordMeter value="abc" />)
    expect(screen.getByText('Weak')).toBeInTheDocument()
  })
})

// ─── TagInput ─────────────────────────────────────────────────────────────────
describe('TagInput', () => {
  test('renders existing tags', () => {
    render(<TagInput value={['React', 'TypeScript']} onChange={() => {}} />)
    expect(screen.getByText('React')).toBeInTheDocument()
    expect(screen.getByText('TypeScript')).toBeInTheDocument()
  })

  test('adds a tag on Enter', async () => {
    const onChange = vi.fn()
    render(<TagInput value={[]} onChange={onChange} />)
    const input = screen.getByRole('textbox')
    await userEvent.type(input, 'NextJS{Enter}')
    expect(onChange).toHaveBeenCalledWith(['NextJS'])
  })

  test('removes a tag when × button is clicked', async () => {
    const onChange = vi.fn()
    render(<TagInput value={['React']} onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: /remove React/i }))
    expect(onChange).toHaveBeenCalledWith([])
  })
})

// ─── NumberStepper ────────────────────────────────────────────────────────────
describe('NumberStepper', () => {
  test('renders − and + buttons and an input', () => {
    render(<NumberStepper defaultValue={5} />)
    expect(screen.getByRole('button', { name: /decrease/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /increase/i })).toBeInTheDocument()
    expect(screen.getByRole('spinbutton')).toHaveValue(5)
  })

  test('increments on + click', async () => {
    const onChange = vi.fn()
    render(<NumberStepper defaultValue={3} onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: /increase/i }))
    expect(onChange).toHaveBeenCalledWith(4)
  })

  test('decrements on − click', async () => {
    const onChange = vi.fn()
    render(<NumberStepper defaultValue={3} onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: /decrease/i }))
    expect(onChange).toHaveBeenCalledWith(2)
  })

  test('respects min boundary', async () => {
    const onChange = vi.fn()
    render(<NumberStepper defaultValue={1} min={1} onChange={onChange} />)
    expect(screen.getByRole('button', { name: /decrease/i })).toBeDisabled()
  })
})

// ─── SegmentedControl ─────────────────────────────────────────────────────────
describe('SegmentedControl', () => {
  const segs = [{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }]

  test('renders segment buttons', () => {
    render(<SegmentedControl segments={segs} defaultValue="grid" />)
    expect(screen.getByRole('radio', { name: 'Grid' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'List' })).toBeInTheDocument()
  })

  test('marks active segment as checked', () => {
    render(<SegmentedControl segments={segs} value="list" onChange={() => {}} />)
    expect(screen.getByRole('radio', { name: 'List' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('radio', { name: 'Grid' })).toHaveAttribute('aria-checked', 'false')
  })

  test('calls onChange when a segment is clicked', async () => {
    const onChange = vi.fn()
    render(<SegmentedControl segments={segs} value="grid" onChange={onChange} />)
    await userEvent.click(screen.getByRole('radio', { name: 'List' }))
    expect(onChange).toHaveBeenCalledWith('list')
  })
})

// ─── ExpandingTextarea ────────────────────────────────────────────────────────
describe('ExpandingTextarea', () => {
  test('renders a textarea', () => {
    render(<ExpandingTextarea placeholder="Type here" />)
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  test('syncs data-value on change', async () => {
    const { container } = render(<ExpandingTextarea defaultValue="" />)
    const wrapper = container.querySelector('[data-slot="expanding-textarea"]') as HTMLElement
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement
    await userEvent.type(textarea, 'Hello')
    expect(wrapper.dataset.value).toBe('Hello')
  })
})
