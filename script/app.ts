function createPathElement() : SVGPathElement {
    return document.createElementNS("http://www.w3.org/2000/svg", "path");
}

type Coord = {x : number, y : number};

class SVGCMDBuilder {
    private static BuildCmd(cmd : string, c : Coord) : string {
        return cmd + " " + c.x.toString() + " " + c.y.toString() +" ";
    }
    command_stack : string = "";
    static MakeStart(c : Coord) : SVGCMDBuilder {
        let svg = new SVGCMDBuilder;
        svg.command_stack += this.BuildCmd("M",c);
        return svg;
    }
    NextNode(c : Coord) : SVGCMDBuilder {
        this.command_stack += SVGCMDBuilder.BuildCmd("L",c);
        return this;
    }
    End() : string {
        return this.command_stack;
    }
}

abstract class MapElement{
    protected abstract DrawSelf() : SVGPathElement;
    protected children : MapElement[] = [];

    public GetChildren() {return this.children}
    public Draw() : SVGPathElement[] {
        return [this.DrawSelf(),...this.children.map(elem => elem.Draw()).flat()];
    };
    public Push(m : MapElement) : void {this.children.push(m)}
}

interface Clickable extends MapElement{
    OnClick() : void;
}

interface Hoverable extends MapElement{
    OnHover() : void;
}

abstract class LineSegment extends MapElement {
    protected width: number = 4;
}

class Curve extends LineSegment {
    private start : Coord;
    private center : Coord;
    private radious : number;
    
    protected DrawSelf() : SVGPathElement {
        let line = createPathElement();
        //line.setAttribute("d",SVGCMDBuilder.MakeStart(this.start).NextNode(this.end).End());
        line.setAttribute("stroke", "black");
        line.setAttribute("stroke-width", this.width.toString());
        line.setAttribute("fill", "none");
        return line;
    }
}

class StraightLine extends LineSegment {
    
    private start : Coord;
    private end : Coord;

    protected DrawSelf() : SVGPathElement {
        let line = createPathElement();
        line.setAttribute("d",SVGCMDBuilder.MakeStart(this.start).NextNode(this.end).End());
        line.setAttribute("stroke", "black");
        line.setAttribute("stroke-width", this.width.toString());
        line.setAttribute("fill", "none");
        return line;
    }

    public constructor(start : Coord, end : Coord){
        super();
        this.start = start;
        this.end = end;
    }
}


class LineStyle {
    colour : string;
    width : number;
    
    inner_strokes : LineStyle[] = [];
}

class Line {
    segments : LineSegment[] = [];
    default_style : LineStyle;
}

class ViewPort {
    public readonly root : SVGSVGElement = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    private readonly lines : Line[] = [];
    //stations
    //legend

    public constructor() {
        this.root.style.width = "1000";
        this.root.style.height = "1000";
        this.root.setAttribute("viewBox", "0 0 1000 1000");
    }

    public getRoot() {return this.root;}
}

let viewPort = new ViewPort();
viewPort.root.appendChild(new StraightLine({x:1,y:20},{x:2,y:100}).Draw()[0])
document.body.appendChild(viewPort.root);